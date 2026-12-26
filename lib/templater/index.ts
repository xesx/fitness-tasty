import { findPackageJSON } from 'node:module'
import { dirname, resolve } from 'node:path'

import { Liquid } from 'liquidjs'

const manifest = findPackageJSON(import.meta.url)

if (!manifest) {
  throw new Error('Cannot locate @ft/lib package.json')
}

const options = {
  root: resolve(dirname(manifest), '../template'),
  strictVariables: true,
  relativeReference: false,
}
const plain = new Liquid(options)
const html = new Liquid({ ...options, outputEscape: 'escape' })

type TemplateParams = { name: string; data?: Record<string, unknown> }

export async function renderTemplate({ name, data = {} }: TemplateParams): Promise<string> {
  const engine = name.endsWith('.html') ? html : plain

  return await engine.renderFile(`${name}.liquid`, data)
}
