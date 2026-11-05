import command from '../config.json' assert {type: 'json'};

(() => {
  const style = document.createElement('style')
  const head = document.head
  const outputColor = `.output {color: var(--color-input-text)}`
  const prompt = `.shell-prompt, .prompt-corner {color: var(--color-prompt-default)}`
  const banner = `pre {color: var(--color-banner)}`
  const link = `a {color: var(--color-link)}`
  const linkHighlight = `a:hover {background: var(--color-link-hover-bg)}`
  const linkTextHighlight = `a:hover {color: var(--color-link-hover-text)}`
  const commandHighlight = `.command {color: var(--color-command)}`
  const keys = `.keys {color: var(--color-banner)}`

  head.appendChild(style)


  if (!style.sheet) return

  if (!command.colors.border.visible) {
    style.sheet.insertRule("#bars {display: none}")    
    style.sheet.insertRule("main {border: none}")
  } else {
    style.sheet.insertRule(`main {border-color: var(--color-border-window)}`)
    style.sheet.insertRule(`#bars {border-bottom-color: var(--color-border-window)}`)
    style.sheet.insertRule(`#bar-1 {color: var(--color-titlebar-text)}`)
    style.sheet.insertRule(`.window-title {color: var(--color-titlebar-text)}`)
  }

  style.sheet.insertRule(outputColor)
  style.sheet.insertRule(prompt)
  style.sheet.insertRule(banner)
  style.sheet.insertRule(link)
  style.sheet.insertRule(linkHighlight)
  style.sheet.insertRule(linkTextHighlight)
  style.sheet.insertRule(commandHighlight)
  style.sheet.insertRule(keys)
})()
