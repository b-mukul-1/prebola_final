import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f); const nodes = doc.getRoot().listNodes();
  const withEx = nodes.filter(n => n.getExtras()?.explode);
  console.log(f.split('/').pop(), '| nodes', nodes.length, '| explode extras', withEx.length, '| ext', doc.getRoot().listExtensionsUsed().map(e => e.extensionName).join(','), '| sample', withEx.slice(0, 3).map(n => n.getName() + JSON.stringify(n.getExtras().explode)).join(' '));
}
