const namedArguments = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      positional: 'Передавай аргументы одним объектом, например foo({ bar, some }).',
    },
  },
  create(context) {
    const services = context.sourceCode.parserServices
    const program = services.program

    function hasExternalSignature(node) {
      if (!program || !node.body || node.type === 'FunctionDeclaration') {
        return false
      }

      const tsNode = services.esTreeNodeToTSNodeMap.get(node)
      const type = program.getTypeChecker().getContextualType(tsNode)

      return type?.getCallSignatures().some((signature) => {
        const source = signature.getDeclaration()?.getSourceFile()
        return (
          source &&
          (program.isSourceFileDefaultLibrary(source) ||
            program.isSourceFileFromExternalLibrary(source))
        )
      })
    }

    function check(node) {
      const params = node.params.filter((param) => param.name !== 'this')

      if (params.length < 2) {
        return
      }

      const method = node.parent

      if (method.type === 'MethodDefinition') {
        const decorators = method.parent.parent.decorators

        if (
          method.kind === 'constructor' &&
          decorators.some(({ expression }) =>
            ['Injectable', 'Controller', 'Module'].includes(expression.callee?.name),
          )
        ) {
          return
        }
      } else if (hasExternalSignature(node)) {
        return
      }

      context.report({ node: params[1], messageId: 'positional' })
    }

    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
      TSDeclareFunction: check,
      TSEmptyBodyFunctionExpression: check,
      TSMethodSignature: check,
      TSFunctionType: check,
    }
  },
}

export default namedArguments
