const compactObjects = {
  meta: {
    type: 'layout',
    fixable: 'code',
    schema: [],
    messages: { compact: 'Запиши объект в одну строку, если она укладывается в 100 символов.' },
  },
  create(context) {
    const source = context.sourceCode

    function check(node) {
      const open = source.getFirstToken(node)
      const close = node.typeAnnotation
        ? source.getTokenBefore(node.typeAnnotation)
        : source.getLastToken(node)

      if (open.loc.start.line === close.loc.end.line) {
        return
      }

      const tokens = source.getTokensBetween(open, close, { includeComments: true })

      if (
        tokens.some((token) => token.type === 'Line' || token.loc.start.line !== token.loc.end.line)
      ) {
        return
      }

      let text = '{'
      let previous = open

      for (const [index, token] of tokens.entries()) {
        const next = tokens[index + 1] ?? close

        // Line breaks inside a function body can affect automatic semicolon insertion.
        if (token.type === 'Punctuator' && token.value === '{') {
          const block = source.getNodeByRangeIndex(token.range[0])

          if (block?.type === 'BlockStatement' && block.loc.start.line !== block.loc.end.line) {
            return
          }
        }

        if (token.type === 'Punctuator' && token.value === ',' && next.value === '}') {
          continue
        }

        if (previous === open || previous.range[1] < token.range[0]) {
          text += ' '
        }

        text += source.getText(token)
        previous = token
      }

      text += tokens.length ? ' }' : '}'
      const suffix = source.lines[close.loc.end.line - 1].slice(close.loc.end.column)

      if (open.loc.start.column + text.length + suffix.length > 100) {
        return
      }

      context.report({
        loc: { start: open.loc.start, end: close.loc.end },
        messageId: 'compact',
        fix: (fixer) => fixer.replaceTextRange([open.range[0], close.range[1]], text),
      })
    }

    return { ObjectExpression: check, ObjectPattern: check }
  },
}

export default compactObjects
