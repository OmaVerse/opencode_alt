import z from "zod"
import { Tool } from "./tool"
import DESCRIPTION from "./browsertest.txt"
import { Permission } from "../permission"
import { Config } from "../config/config"
import { Log } from "../util/log"
import type { MessageV2 } from "../session/message-v2"
import { Identifier } from "../id/id"

const log = Log.create({ service: "browsertest-tool" })
const DEFAULT_TIMEOUT = 30 * 1000 // 30 seconds
const MAX_TIMEOUT = 5 * 60 * 1000 // 5 minutes
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const BrowserTestTool = Tool.define("browsertest", {
  description: DESCRIPTION,
  parameters: z.object({
    url: z.string().describe("The URL to navigate to and test"),
    actions: z
      .array(
        z.object({
          type: z
            .enum(["click", "type", "wait", "screenshot", "extract", "evaluate", "navigate", "scroll"])
            .describe("The type of action to perform"),
          selector: z.string().optional().describe("CSS selector for the element to interact with"),
          text: z.string().optional().describe("Text to type or content to wait for"),
          code: z.string().optional().describe("JavaScript code to evaluate in the browser context"),
          timeout: z.number().optional().describe("Timeout for this specific action in milliseconds"),
        }),
      )
      .describe("Array of actions to perform in sequence"),
    headless: z.boolean().optional().describe("Run browser in headless mode (default: true)"),
    viewport: z
      .object({
        width: z.number().optional(),
        height: z.number().optional(),
      })
      .optional()
      .describe("Viewport dimensions"),
    timeout: z.number().optional().describe("Overall timeout in milliseconds (max 300000)"),
  }),
  async execute(params, ctx) {
    if (!params.url.startsWith("http://") && !params.url.startsWith("https://")) {
      throw new Error("URL must start with http:// or https://")
    }

    const cfg = await Config.get()
    if (cfg.permission?.browsertest === "ask") {
      await Permission.ask({
        type: "browsertest",
        sessionID: ctx.sessionID,
        messageID: ctx.messageID,
        callID: ctx.callID,
        title: "Test browser: " + params.url,
        metadata: {
          url: params.url,
          actions: params.actions,
        },
      })
    }

    const timeout = Math.min(params.timeout ?? DEFAULT_TIMEOUT, MAX_TIMEOUT)
    const headless = params.headless ?? true

    let puppeteer: typeof import("puppeteer")
    try {
      puppeteer = await import("puppeteer")
    } catch (error) {
      throw new Error(
        "Puppeteer is not installed. Please install it with: bun add puppeteer",
      )
    }

    let browser
    try {
      browser = await puppeteer.launch({
        headless,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      if (
        errorMessage.includes("Could not find Chrome") ||
        errorMessage.includes("chrome") ||
        errorMessage.includes("BrowserFetcher") ||
        errorMessage.includes("executable doesn't exist")
      ) {
        throw new Error(
          `Chrome browser is not installed for Puppeteer.\n\nPlease run: npx puppeteer browsers install chrome\nOr using bun: bunx puppeteer browsers install chrome\n\nOriginal error: ${errorMessage}`,
        )
      }
      throw error
    }

    const results: string[] = []
    const attachments: MessageV2.FilePart[] = []

    try {
      const page = await browser.newPage()

      if (params.viewport) {
        await page.setViewport({
          width: params.viewport.width ?? 1280,
          height: params.viewport.height ?? 720,
        })
      }

      page.setDefaultTimeout(timeout)
      page.setDefaultNavigationTimeout(timeout)

      await page.goto(params.url, {
        waitUntil: "networkidle2",
        timeout,
      })

      results.push(`Navigated to ${params.url}`)

      for (const action of params.actions) {
        const actionTimeout = action.timeout ?? timeout

        try {
          switch (action.type) {
            case "click": {
              if (!action.selector) {
                throw new Error("Selector is required for click action")
              }
              await page.waitForSelector(action.selector, { timeout: actionTimeout })
              await page.click(action.selector)
              results.push(`Clicked element: ${action.selector}`)
              break
            }

            case "type": {
              if (!action.selector) {
                throw new Error("Selector is required for type action")
              }
              if (!action.text) {
                throw new Error("Text is required for type action")
              }
              await page.waitForSelector(action.selector, { timeout: actionTimeout })
              await page.type(action.selector, action.text, { delay: 50 })
              results.push(`Typed "${action.text}" into ${action.selector}`)
              break
            }

            case "wait": {
              if (action.selector) {
                await page.waitForSelector(action.selector, { timeout: actionTimeout })
                results.push(`Waited for selector: ${action.selector}`)
              } else if (action.text) {
                await page.waitForFunction(
                  (text) => document.body.innerText.includes(text),
                  { timeout: actionTimeout },
                  action.text,
                )
                results.push(`Waited for text: "${action.text}"`)
              } else {
                await delay(actionTimeout)
                results.push(`Waited for ${actionTimeout}ms`)
              }
              break
            }

            case "screenshot": {
              const screenshot = await page.screenshot()
              const screenshotBuffer = typeof screenshot === "string" ? Buffer.from(screenshot, "base64") : screenshot
              const timestamp = Date.now()
              const filename = `screenshot-${timestamp}.png`
              const filePart: MessageV2.FilePart = {
                id: Identifier.ascending("part"),
                sessionID: ctx.sessionID,
                messageID: ctx.messageID,
                type: "file",
                mime: "image/png",
                url: `data:image/png;base64,${screenshotBuffer.toString("base64")}`,
              }
              attachments.push(filePart)
              results.push(`Screenshot captured: ${filename} (available as attachment)`)
              break
            }

            case "extract": {
              if (!action.selector) {
                throw new Error("Selector is required for extract action")
              }
              await page.waitForSelector(action.selector, { timeout: actionTimeout })
              const content = await page.evaluate((sel) => {
                const element = document.querySelector(sel)
                return element ? element.textContent || element.innerHTML : null
              }, action.selector)
              results.push(`Extracted from ${action.selector}: ${content?.substring(0, 200)}`)
              break
            }

            case "evaluate": {
              if (!action.code) {
                throw new Error("Code is required for evaluate action")
              }
              const result = await page.evaluate((code) => {
                return eval(code)
              }, action.code)
              results.push(`Evaluated code, result: ${JSON.stringify(result).substring(0, 200)}`)
              break
            }

            case "navigate": {
              if (!action.text) {
                throw new Error("URL is required for navigate action")
              }
              await page.goto(action.text, {
                waitUntil: "networkidle2",
                timeout: actionTimeout,
              })
              results.push(`Navigated to ${action.text}`)
              break
            }

            case "scroll": {
              if (action.selector) {
                await page.evaluate((sel) => {
                  const element = document.querySelector(sel)
                  if (element) {
                    element.scrollIntoView({ behavior: "smooth", block: "center" })
                  }
                }, action.selector)
                results.push(`Scrolled to ${action.selector}`)
              } else {
                await page.evaluate(() => {
                  window.scrollTo(0, document.body.scrollHeight)
                })
                results.push("Scrolled to bottom of page")
              }
              await delay(500)
              break
            }
          }
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error)
          results.push(`Action ${action.type} failed: ${errorMsg}`)
          log.error("Browser action failed", { action, error: errorMsg })
        }

        if (ctx.abort.aborted) {
          results.push("Test aborted by user")
          break
        }
      }

      const finalUrl = page.url()
      const title = await page.title()

      results.push(`\nFinal URL: ${finalUrl}`)
      results.push(`Page title: ${title}`)

      if (attachments.length > 0) {
        results.push(`\nNote: ${attachments.length} screenshot(s) captured and attached. Screenshots are available as file attachments in the response.`)
      }

      return {
        title: `Browser Test: ${params.url}`,
        metadata: {
          url: params.url,
          finalUrl,
          title,
          actionsCount: params.actions.length,
          screenshotsCount: attachments.length,
        },
        output: results.join("\n"),
        attachments: attachments.length > 0 ? attachments : undefined,
      }
    } finally {
      await browser.close()
    }
  },
})

