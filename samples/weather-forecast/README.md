# staffbase / weather-forecast
## Installation

```bash
$ yarn install
```

## Running the app

| Command | Description |
|---|---|
| `yarn start` | Starts the development server |
| `yarn run build` | Creates the production build |
| `yarn run build:watch` | Creates the production build and watch for changes |
| `yarn run test` | Runs the unit tests |
| `yarn run test:watch` | Runs the unit tests and watches for changes |
| `yarn run type-check` | Checks the codebase on type errors |
| `yarn run type-check:watch` | Checks the codebase on type errors and watches for changes |
| `yarn run lint` | Checks the codebase on style issues |
| `yarn run lint:fix` | Fixes style issues in the codebase |


## API key

The widget needs an [openweathermap.org](https://openweathermap.org/api) API key, which is stored in the widget settings.

> **Warning:** Widget settings are visible to everyone who can view the page. Use only a restricted key that is safe to publish, for example a dedicated key with a low usage limit. Never enter a Staffbase API token or another secret.

## Building the form for configuration

This project uses [react-jsonschema-form](https://rjsf-team.github.io/react-jsonschema-form/) for configuring the widget properties. For more information consult their [documentation](https://rjsf-team.github.io/react-jsonschema-form/docs/)
