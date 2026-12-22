# Sauce Demo Automation

Framework de automatización E2E para [Sauce Demo](https://www.saucedemo.com/) con **Playwright + JavaScript** y **Page Object Model**.

Cubre los tres flujos pedidos en la prueba:

1. Login exitoso con `standard_user`
2. Login fallido con credenciales inválidas, validando el mensaje de error
3. Compra happy path: login → agregar producto → carrito → checkout → confirmación

## Requisitos

- Node.js 20 o superior (recomendado: 24, ver `.nvmrc`)
- npm

## Instalación

```bash
cd saucedemo-automation
nvm use
npm install
npx playwright install
npx playwright install chrome msedge
cp .env.example .env
```

`.env` no se versiona. Las credenciales de Sauce Demo son públicas y están en la home del sitio; se cargan por variables de entorno para no hardcodearlas en tests ni en page objects.

## Cómo correr los tests

```bash
npm test
```

Otros comandos útiles:

```bash
npm run test:headed
npx playwright test --project=firefox
```

## Cómo ver el reporte

Después de la corrida, Playwright genera un reporte HTML en `playwright-report/`.

```bash
npm run test:report
```

## Estructura

```text
saucedemo-automation/
├── pages/                      # Page Objects
│   ├── Header.js               # Header compartido (título, carrito)
│   ├── LoginPage.js
│   ├── InventoryPage.js
│   ├── CartPage.js
│   ├── CheckoutInformationPage.js
│   ├── CheckoutOverviewPage.js
│   └── CheckoutCompletePage.js
├── tests/
│   ├── fixtures.js             # Inyección de page objects y credenciales
│   ├── login.spec.js
│   └── checkout.spec.js
├── .env                        # Local, no se sube a git
├── .env.example
├── playwright.config.js
├── package.json
└── README.md
```

## Decisiones tomadas

### Page Object Model

Hay un page object por pantalla del flujo. El header autenticado (título de página y acceso al carrito) vive en `Header.js` porque se reutiliza en inventario y carrito sin duplicar selectores.

Los tests hablan solo con page objects: no usan `page`, ni selectores, ni URLs. Cada page object encapsula:

- locators de esa pantalla
- acciones (`login`, `addProductToCart`, `checkout`, etc.)
- verificaciones (`expectLoaded`, `expectInvalidCredentialsError`, `expectOrderConfirmed`)

Así el spec describe el flujo de negocio y el page object concentra cómo se interactúa y cómo se valida cada pantalla.

### Selectores

Sauce Demo expone atributos `data-test` estables en casi todos los elementos relevantes. En `playwright.config.js` se configuró:

```js
testIdAttribute: 'data-test'
```

Eso permite usar `page.getByTestId('username')` en lugar de CSS frágil o XPath. Se priorizó `data-test` porque:

- Está pensado para automation y no depende de estilos ni de la estructura visual
- Es más estable que clases CSS (`btn_action`, `inventory_item_name`, etc.)
- Encaja con la API recomendada de Playwright (`getByTestId`)

No se usaron selectores por texto visible como estrategia principal, porque un cambio de copy rompería el test aunque la funcionalidad siguiera igual. El texto sí se usa en las aserciones, que es donde corresponde validar lo que ve el usuario.

`inventory-item-name` se reutiliza en inventario, carrito y overview. Por eso los locators de `CartPage` y `CheckoutOverviewPage` están acotados al contenedor de cada pantalla (`cart-contents-container` y `checkout-summary-container`). Un `getByTestId` global sería ambiguo y Playwright fallaría por strict mode.

### Configuración

- `BASE_URL`, usuarios y contraseñas salen de `.env`
- `playwright.config.js` define `baseURL`, timeouts, `retries: 1` en local (`2` en CI) y reporter HTML
- Los datos de checkout (nombre, apellido, código postal) viven en el spec: son datos de prueba del escenario, no secretos ni configuración de entorno

### Fixtures

`tests/fixtures.js` extiende el `test` de Playwright para inyectar page objects y credenciales. Los specs reciben `loginPage`, `inventoryPage`, `cartPage`, etc. y no instancian páginas ni usan el objeto `page` directamente.

### Alcance del browser

El enunciado no limita la suite a un solo browser. En `playwright.config.js` se configuraron todos los browsers y viewports que Playwright documenta como proyectos habituales:

- Chromium, Firefox y WebKit (los engines que Playwright instala)
- Mobile Chrome (Pixel 5) y Mobile Safari (iPhone 12)
- Google Chrome y Microsoft Edge (canales branded instalados en la máquina)

`npm test` corre la matriz completa. Para un solo browser: `npx playwright test --project=firefox`.

## Limitaciones conocidas

- Solo se automatizaron los tres flujos obligatorios. No hay cobertura de `locked_out_user`, ordenamiento, remove from cart ni validaciones negativas de checkout.
- Google Chrome y Microsoft Edge dependen de que esos browsers estén instalados en la máquina (`npx playwright install chrome msedge`). Chromium, Firefox y WebKit los baja Playwright.
- No hay pipeline de CI; la ejecución es local con `npm test`.
- Sauce Demo es un sitio de demo público. Si el ambiente está caído o cambia un `data-test`, los tests fallan aunque el framework esté bien.
- El primer install necesita red para bajar browsers de Playwright.

## Notas para la entrevista

Si algo del enunciado era ambiguo, se resolvió con este criterio y quedó documentado acá. El foco fue un framework chico, reproducible y fácil de defender: selectores centralizados, configuración por entorno y tests que se pueden correr con un solo comando.
