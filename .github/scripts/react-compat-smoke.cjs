const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');

const dom = new JSDOM('<!doctype html><div id="root"></div>', {
  url: 'http://localhost',
  pretendToBeVisual: true,
});

global.window = dom.window;
global.document = dom.window.document;
global.HTMLElement = dom.window.HTMLElement;
global.KeyboardEvent = dom.window.KeyboardEvent;
global.IS_REACT_ACT_ENVIRONMENT = true;
Object.defineProperty(global, 'navigator', {
  configurable: true,
  value: dom.window.navigator,
});

const React = require('react');
const ReactDOM = require('react-dom');
const { KeyOverlay } = require('react-keycast');
const act = React.act ?? require('react-dom/test-utils').act;
const reactMajor = Number.parseInt(React.version.split('.')[0], 10);
const container = document.getElementById('root');

async function run() {
  let unmount;

  if (reactMajor >= 18) {
    const { createRoot } = require('react-dom/client');
    const root = createRoot(container);
    unmount = () => root.unmount();
    await act(async () => {
      root.render(
        React.createElement(
          React.StrictMode,
          null,
          React.createElement(KeyOverlay)
        )
      );
    });
  } else {
    unmount = () => ReactDOM.unmountComponentAtNode(container);
    await act(async () => {
      ReactDOM.render(
        React.createElement(
          React.StrictMode,
          null,
          React.createElement(KeyOverlay)
        ),
        container
      );
    });
  }

  assert.equal(document.querySelector('.key-overlay'), null);

  await act(async () => {
    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'a',
        code: 'KeyA',
        bubbles: true,
      })
    );
  });

  assert.equal(document.querySelector('.key-overlay')?.textContent, 'a');

  await act(async () => unmount());
  dom.window.close();
  console.log(`React ${React.version} compatibility smoke check passed.`);
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
