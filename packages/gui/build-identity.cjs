/**
 * Which product a packaged build is. `GUI_PRODUCT` picks one at package time; unset or empty
 * means Flavian. Only these three fields of the electron-builder config vary with it
 * (electron-builder.cjs reads them from here).
 *
 * `productName` must equal the product manifest's `displayName` (src/shared/product), which
 * tests/packaging/electron-builder-config.test.mts checks: this file is plain CommonJS because
 * electron-builder loads its config without a TypeScript loader.
 */
const BUILD_IDENTITIES = {
  flavian: { productName: 'Flavian', appId: 'net.pmds.flavian.gui', executableName: 'flavian' },
  aurelius: { productName: 'Aurelius', appId: 'net.pmds.aurelius.gui', executableName: 'aurelius' },
  vespasian: { productName: 'Vespasian', appId: 'net.pmds.vespasian.gui', executableName: 'vespasian' },
};

const DEFAULT_PRODUCT = 'flavian';

/**
 * The identity for a `GUI_PRODUCT` value.
 * @param {string | undefined} product
 * @returns {{ productName: string, appId: string, executableName: string }}
 */
function buildIdentity(product) {
  const id = product || DEFAULT_PRODUCT;
  if (!Object.hasOwn(BUILD_IDENTITIES, id)) {
    throw new Error(
      `GUI_PRODUCT="${id}" is not a product this app can be built as. Known: ${Object.keys(BUILD_IDENTITIES).join(', ')}.`,
    );
  }
  return BUILD_IDENTITIES[id];
}

module.exports = { BUILD_IDENTITIES, DEFAULT_PRODUCT, buildIdentity };
