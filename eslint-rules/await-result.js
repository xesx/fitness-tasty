const awaitResult = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      missingVariable: 'Store the awaited result in a separate variable or use return await.',
    },
  },
  create(context) {
    const services = context.sourceCode.parserServices
    const checker = services.program.getTypeChecker()

    return {
      AwaitExpression(node) {
        const parent = node.parent

        if (
          parent.type === 'VariableDeclarator' ||
          parent.type === 'ReturnStatement' ||
          (parent.type === 'AssignmentExpression' &&
            parent.operator === '=' &&
            parent.left.type === 'Identifier' &&
            parent.parent.type === 'ExpressionStatement')
        ) {
          return
        }

        if (services.getTypeAtLocation(node) === checker.getVoidType()) {
          return
        }

        context.report({ node, messageId: 'missingVariable' })
      },
    }
  },
}

export default awaitResult
