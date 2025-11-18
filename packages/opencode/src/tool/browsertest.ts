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
    log.info("browsertest tool execution started", { url: params.url, actionsCount: params.actions.length })
    
    if (!params.url.startsWith("http://") && !params.url.startsWith("https://")) {
      throw new Error("URL must start with http:// or https://")
    }

    log.info("checking permissions")
    const cfg = await Config.get()
    if (cfg.permission?.browsertest === "ask") {
      log.info("permission check required, asking user")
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
      log.info("permission granted")
    }

    const timeout = Math.min(params.timeout ?? DEFAULT_TIMEOUT, MAX_TIMEOUT)
    const headless = params.headless ?? true
    log.info("importing puppeteer", { timeout, headless })

    let puppeteer: typeof import("puppeteer")
    try {
      puppeteer = await import("puppeteer")
      log.info("puppeteer imported successfully")
    } catch (error) {
      log.error("puppeteer import failed", { error })
      throw new Error(
        "Puppeteer is not installed. Please install it with: bun add puppeteer",
      )
    }

    log.info("launching browser")
    let browser
    try {
      browser = await puppeteer.launch({
        headless,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      })
      log.info("browser launched successfully")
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
      log.info("creating new page")
      const page = await browser.newPage()
      log.info("page created")

      // Auto-dismiss dialogs (alerts, confirms, prompts) to prevent blocking
      page.on("dialog", async (dialog) => {
        log.info("dialog detected, auto-dismissing", { type: dialog.type(), message: dialog.message() })
        await dialog.dismiss()
      })

      if (params.viewport) {
        log.info("setting viewport", { viewport: params.viewport })
        await page.setViewport({
          width: params.viewport.width ?? 1280,
          height: params.viewport.height ?? 720,
        })
      }

      page.setDefaultTimeout(timeout)
      page.setDefaultNavigationTimeout(timeout)

      log.info("navigating to URL", { url: params.url })
      await page.goto(params.url, {
        waitUntil: "networkidle2",
        timeout,
      })
      log.info("navigation completed")

      results.push(`Navigated to ${params.url}`)

      log.info("starting actions loop", { totalActions: params.actions.length })
      for (let i = 0; i < params.actions.length; i++) {
        const action = params.actions[i]
        const actionTimeout = action.timeout ?? timeout

        log.info("executing action", { index: i + 1, total: params.actions.length, type: action.type, selector: action.selector, text: action.text })

        try {
          switch (action.type) {
            case "click": {
              if (!action.selector) {
                throw new Error("Selector is required for click action")
              }
              log.info("waiting for selector before click", { selector: action.selector })
              await page.waitForSelector(action.selector, { timeout: actionTimeout })
              log.info("selector found, clicking", { selector: action.selector })
              await page.click(action.selector)
              log.info("click completed", { selector: action.selector })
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
              log.info("waiting for selector before type", { selector: action.selector })
              await page.waitForSelector(action.selector, { timeout: actionTimeout })
              log.info("selector found, typing", { selector: action.selector, textLength: action.text.length })
              await page.type(action.selector, action.text, { delay: 50 })
              log.info("typing completed", { selector: action.selector })
              results.push(`Typed "${action.text}" into ${action.selector}`)
              break
            }

            case "wait": {
              if (action.selector) {
                log.info("waiting for selector", { selector: action.selector })
                await page.waitForSelector(action.selector, { timeout: actionTimeout })
                log.info("selector found", { selector: action.selector })
                results.push(`Waited for selector: ${action.selector}`)
              } else if (action.text) {
                log.info("waiting for text", { text: action.text })
                await page.waitForFunction(
                  (text) => document.body.innerText.includes(text),
                  { timeout: actionTimeout },
                  action.text,
                )
                log.info("text found", { text: action.text })
                results.push(`Waited for text: "${action.text}"`)
              } else {
                log.info("waiting for timeout", { timeout: actionTimeout })
                await delay(actionTimeout)
                log.info("timeout wait completed")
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
              log.info("evaluating code", { codeLength: action.code.length })
              const result = await page.evaluate((code) => {
                return eval(code)
              }, action.code)
              log.info("code evaluation completed", { resultType: typeof result })
              results.push(`Evaluated code, result: ${JSON.stringify(result).substring(0, 200)}`)
              break
            }

            case "navigate": {
              if (!action.text) {
                throw new Error("URL is required for navigate action")
              }
              log.info("navigating to URL", { url: action.text })
              await page.goto(action.text, {
                waitUntil: "networkidle2",
                timeout: actionTimeout,
              })
              log.info("navigation completed", { url: action.text })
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
          log.info("action completed successfully", { index: i + 1, type: action.type })
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error)
          log.error("Browser action failed", { action, error: errorMsg, index: i + 1 })
          results.push(`Action ${action.type} failed: ${errorMsg}`)
        }

        if (ctx.abort.aborted) {
          log.info("test aborted by user")
          results.push("Test aborted by user")
          break
        }
      }

      log.info("all actions completed, gathering final page info")
      const finalUrl = page.url()
      const title = await page.title()

      results.push(`\nFinal URL: ${finalUrl}`)
      results.push(`Page title: ${title}`)

      if (attachments.length > 0) {
        results.push(`\nNote: ${attachments.length} screenshot(s) captured and attached. Screenshots are available as file attachments in the response.`)
      }

      log.info("browsertest tool execution completed", { finalUrl, title, resultsCount: results.length })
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
      log.info("closing browser")
      await browser.close()
      log.info("browser closed")
    }
  },
})

