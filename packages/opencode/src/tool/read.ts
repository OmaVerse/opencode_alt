import z from "zod"
import * as fs from "fs"
import * as path from "path"
import { Tool } from "./tool"
import { LSP } from "../lsp"
import { FileTime } from "../file/time"
import DESCRIPTION from "./read.txt"
import { Filesystem } from "../util/filesystem"
import { Instance } from "../project/instance"
import { Provider } from "../provider/provider"
import { Identifier } from "../id/id"
import { Permission } from "../permission"
import { Agent } from "@/agent/agent"
import { iife } from "@/util/iife"

type ReadMetadata = {
  preview: string
  fileType: string
  sheetName?: string
  totalSheets?: number
  totalRows?: number
  pages?: number
  title?: string
}

type PdfParseResult = {
  text?: string
  info?: { Title?: string }
  numpages?: number
}

type PdfParseFn = (buffer: Buffer) => Promise<PdfParseResult>

const DEFAULT_READ_LIMIT = 2000
const MAX_LINE_LENGTH = 2000

const parameters = z.object({
  filePath: z.string().describe("The path to the file to read"),
  offset: z.coerce.number().describe("The line number to start reading from (0-based)").optional(),
  limit: z.coerce.number().describe("The number of lines to read (defaults to 2000)").optional(),
})

export const ReadTool = Tool.define<typeof parameters, ReadMetadata>("read", {
  description: DESCRIPTION,
  parameters,
  async execute(params, ctx) {
    let filepath = params.filePath
    if (!path.isAbsolute(filepath)) {
      filepath = path.join(process.cwd(), filepath)
    }
    const title = path.relative(Instance.worktree, filepath)
    const agent = await Agent.get(ctx.agent)

    if (!ctx.extra?.["bypassCwdCheck"] && !Filesystem.contains(Instance.directory, filepath)) {
      const parentDir = path.dirname(filepath)
      if (agent.permission.external_directory === "ask") {
        await Permission.ask({
          type: "external_directory",
          pattern: parentDir,
          sessionID: ctx.sessionID,
          messageID: ctx.messageID,
          callID: ctx.callID,
          title: `Access file outside working directory: ${filepath}`,
          metadata: {
            filepath,
            parentDir,
          },
        })
      }
    }

    const block = (() => {
      const whitelist = [".env.example", ".env.sample"]

      if (whitelist.some((w) => filepath.endsWith(w))) return false
      if (filepath.includes(".env")) return true

      return false
    })()

    if (block) {
      throw new Error(`The user has blocked you from reading ${filepath}, DO NOT make further attempts to read it`)
    }

    const file = Bun.file(filepath)
    if (!(await file.exists())) {
      const dir = path.dirname(filepath)
      const base = path.basename(filepath)

      const dirEntries = fs.readdirSync(dir)
      const suggestions = dirEntries
        .filter(
          (entry) =>
            entry.toLowerCase().includes(base.toLowerCase()) || base.toLowerCase().includes(entry.toLowerCase()),
        )
        .map((entry) => path.join(dir, entry))
        .slice(0, 3)

      if (suggestions.length > 0) {
        throw new Error(`File not found: ${filepath}\n\nDid you mean one of these?\n${suggestions.join("\n")}`)
      }

      throw new Error(`File not found: ${filepath}`)
    }

    const ext = path.extname(filepath).toLowerCase()

    // Handle CSV files (plain text, should work)
    if (ext === ".csv") {
      const limit = params.limit ?? DEFAULT_READ_LIMIT
      const offset = params.offset || 0
      const text = await file.text()
      const lines = text.split("\n")
      const raw = lines.slice(offset, offset + limit).map((line) => {
        return line.length > MAX_LINE_LENGTH ? line.substring(0, MAX_LINE_LENGTH) + "..." : line
      })
      const content = raw.map((line, index) => {
        return `${(index + offset + 1).toString().padStart(5, "0")}| ${line}`
      })
      const preview = raw.slice(0, 20).join("\n")

      let output = "<file>\n"
      output += content.join("\n")

      const totalLines = lines.length
      const lastReadLine = offset + content.length
      const hasMoreLines = totalLines > lastReadLine

      if (hasMoreLines) {
        output += `\n\n(File has more lines. Use 'offset' parameter to read beyond line ${lastReadLine})`
      } else {
        output += `\n\n(End of file - total ${totalLines} lines)`
      }
      output += "\n</file>"

      LSP.touchFile(filepath, false)
      FileTime.read(ctx.sessionID, filepath)

      return {
        title,
        output,
        metadata: {
          preview,
          fileType: "CSV",
        },
      }
    }

    // Handle Excel files
    if (ext === ".xlsx" || ext === ".xls") {
      try {
        // Dynamic import to avoid requiring the package if not needed
        const XLSX = await import("xlsx").catch(() => null)
        if (!XLSX) {
          throw new Error("xlsx package not found")
        }
        const buffer = await file.arrayBuffer()
        const workbook = XLSX.read(buffer, { type: "array" })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" })

        const limit = params.limit ?? DEFAULT_READ_LIMIT
        const offset = params.offset || 0
        const rows = jsonData.slice(offset, offset + limit) as any[][]

        const content = rows.map((row, index) => {
          const rowNum = (index + offset + 1).toString().padStart(5, "0")
          const rowText = Array.isArray(row) ? row.map((cell) => String(cell || "")).join(",") : String(row || "")
          const displayText = rowText.length > MAX_LINE_LENGTH ? rowText.substring(0, MAX_LINE_LENGTH) + "..." : rowText
          return `${rowNum}| ${displayText}`
        })

        let output = `<file>\nExcel file: ${sheetName} (${workbook.SheetNames.length} sheet(s))\n`
        output += content.join("\n")

        const totalRows = jsonData.length
        const lastReadRow = offset + rows.length
        const hasMoreRows = totalRows > lastReadRow

        if (hasMoreRows) {
          output += `\n\n(File has more rows. Use 'offset' parameter to read beyond row ${lastReadRow})`
        } else {
          output += `\n\n(End of sheet - total ${totalRows} rows)`
        }
        if (workbook.SheetNames.length > 1) {
          output += `\n\n(Other sheets: ${workbook.SheetNames.slice(1).join(", ")})`
        }
        output += "\n</file>"

        FileTime.read(ctx.sessionID, filepath)

        return {
          title,
          output,
          metadata: {
            preview: content.slice(0, 20).join("\n"),
            fileType: "Excel",
            sheetName,
            totalSheets: workbook.SheetNames.length,
            totalRows,
          },
        }
      } catch (error) {
        throw new Error(
          `Failed to read Excel file: ${filepath}. The 'xlsx' package may not be installed. Install it with: bun add xlsx`,
        )
      }
    }

    // Handle PDF files
    if (ext === ".pdf") {
      try {
        // Dynamic import to avoid requiring the package if not needed
        const pdfParseModule = (await import("pdf-parse").catch(() => null)) as
          | PdfParseFn
          | { default?: PdfParseFn }
          | null
        if (!pdfParseModule) {
          throw new Error("pdf-parse package not found")
        }
        const pdfParseFn: PdfParseFn =
          typeof pdfParseModule === "function"
            ? pdfParseModule
            : pdfParseModule.default ?? (() => Promise.reject(new Error("Invalid pdf-parse export")))

        const buffer = await file.arrayBuffer()
        const data = await pdfParseFn(Buffer.from(buffer))

        const text = typeof data.text === "string" ? data.text : ""
        const lines = text.split("\n").filter((line) => line.trim().length > 0)

        const limit = params.limit ?? DEFAULT_READ_LIMIT
        const offset = params.offset || 0
        const raw = lines.slice(offset, offset + limit).map((line) => {
          return line.length > MAX_LINE_LENGTH ? line.substring(0, MAX_LINE_LENGTH) + "..." : line
        })
        const content = raw.map((line, index) => {
          return `${(index + offset + 1).toString().padStart(5, "0")}| ${line}`
        })
        const preview = raw.slice(0, 20).join("\n")

        let output = `<file>\nPDF: ${data.info?.Title || "Untitled"} (${data.numpages} pages)\n`
        output += content.join("\n")

        const totalLines = lines.length
        const lastReadLine = offset + content.length
        const hasMoreLines = totalLines > lastReadLine

        if (hasMoreLines) {
          output += `\n\n(File has more lines. Use 'offset' parameter to read beyond line ${lastReadLine})`
        } else {
          output += `\n\n(End of file - total ${totalLines} lines, ${data.numpages} pages)`
        }
        output += "\n</file>"

        FileTime.read(ctx.sessionID, filepath)

        return {
          title,
          output,
          metadata: {
            preview,
            fileType: "PDF",
            pages: data.numpages,
            title: data.info?.Title,
          },
        }
      } catch (error) {
        throw new Error(
          `Failed to read PDF file: ${filepath}. The 'pdf-parse' package may not be installed. Install it with: bun add pdf-parse`,
        )
      }
    }

    const isImage = isImageFile(filepath)
    const supportsImages = await (async () => {
      if (!ctx.extra?.["providerID"] || !ctx.extra?.["modelID"]) return false
      const providerID = ctx.extra["providerID"] as string
      const modelID = ctx.extra["modelID"] as string
      const model = await Provider.getModel(providerID, modelID).catch(() => undefined)
      if (!model) return false
      return model.info.modalities?.input?.includes("image") ?? false
    })()
    if (isImage) {
      if (!supportsImages) {
        throw new Error(`Failed to read image: ${filepath}, model may not be able to read images`)
      }
      const mime = file.type
      const msg = "Image read successfully"
      return {
        title,
        output: msg,
        metadata: {
          preview: msg,
          fileType: "image",
        },
        attachments: [
          {
            id: Identifier.ascending("part"),
            sessionID: ctx.sessionID,
            messageID: ctx.messageID,
            type: "file",
            mime,
            url: `data:${mime};base64,${Buffer.from(await file.bytes()).toString("base64")}`,
          },
        ],
      }
    }

    const isBinary = await isBinaryFile(filepath, file)
    if (isBinary) throw new Error(`Cannot read binary file: ${filepath}`)

    const limit = params.limit ?? DEFAULT_READ_LIMIT
    const offset = params.offset || 0
    const lines = await file.text().then((text) => text.split("\n"))
    const raw = lines.slice(offset, offset + limit).map((line) => {
      return line.length > MAX_LINE_LENGTH ? line.substring(0, MAX_LINE_LENGTH) + "..." : line
    })
    const content = raw.map((line, index) => {
      return `${(index + offset + 1).toString().padStart(5, "0")}| ${line}`
    })
    const preview = raw.slice(0, 20).join("\n")

    let output = "<file>\n"
    output += content.join("\n")

    const totalLines = lines.length
    const lastReadLine = offset + content.length
    const hasMoreLines = totalLines > lastReadLine

    if (hasMoreLines) {
      output += `\n\n(File has more lines. Use 'offset' parameter to read beyond line ${lastReadLine})`
    } else {
      output += `\n\n(End of file - total ${totalLines} lines)`
    }
    output += "\n</file>"

    // just warms the lsp client
    LSP.touchFile(filepath, false)
    FileTime.read(ctx.sessionID, filepath)

    return {
      title,
      output,
      metadata: {
        preview,
        fileType: "text",
      },
    }
  },
})

function isImageFile(filePath: string): string | false {
  const ext = path.extname(filePath).toLowerCase()
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "JPEG"
    case ".png":
      return "PNG"
    case ".gif":
      return "GIF"
    case ".bmp":
      return "BMP"
    case ".webp":
      return "WebP"
    default:
      return false
  }
}

async function isBinaryFile(filepath: string, file: Bun.BunFile): Promise<boolean> {
  const ext = path.extname(filepath).toLowerCase()
  // binary check for common non-text extensions
  // Note: CSV, XLSX, XLS, PDF are now handled separately above
  switch (ext) {
    case ".zip":
    case ".tar":
    case ".gz":
    case ".exe":
    case ".dll":
    case ".so":
    case ".class":
    case ".jar":
    case ".war":
    case ".7z":
    case ".doc":
    case ".docx":
    case ".ppt":
    case ".pptx":
    case ".odt":
    case ".ods":
    case ".odp":
    case ".bin":
    case ".dat":
    case ".obj":
    case ".o":
    case ".a":
    case ".lib":
    case ".wasm":
    case ".pyc":
    case ".pyo":
      return true
    case ".csv":
    case ".xlsx":
    case ".xls":
    case ".pdf":
      // These are now handled above, shouldn't reach here
      return false
    default:
      break
  }

  const stat = await file.stat()
  const fileSize = stat.size
  if (fileSize === 0) return false

  const bufferSize = Math.min(4096, fileSize)
  const buffer = await file.arrayBuffer()
  if (buffer.byteLength === 0) return false
  const bytes = new Uint8Array(buffer.slice(0, bufferSize))

  let nonPrintableCount = 0
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === 0) return true
    if (bytes[i] < 9 || (bytes[i] > 13 && bytes[i] < 32)) {
      nonPrintableCount++
    }
  }
  // If >30% non-printable characters, consider it binary
  return nonPrintableCount / bytes.length > 0.3
}
