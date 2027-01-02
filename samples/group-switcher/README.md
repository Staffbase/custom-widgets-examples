# staffbase / group-switcher

Lets viewers join or leave a configured list of open groups themselves.

## How it works

The widget calls the Staffbase API on the same origin with the viewer's own session. It only ever changes the viewer's own membership, and the API decides what the viewer may see and change. Joining and leaving also send the CSRF token of the session in the `X-CSRF-Token` header.

**No API token is needed, and none should be added** to the widget's code or configuration.

## Setup

1. In the Staffbase Studio, create the groups with manually managed members and make them visible to the users who should be able to join. The API reports such groups as `open`.
2. Add the group IDs (or external IDs) to the widget configuration.

Conditional groups, groups without visibility and groups the viewer cannot see are left out. If a group is only visible to its own members, a viewer who leaves it cannot join again.

## Limitations

The behaviour in the native mobile apps has not been verified. The widget needs a Staffbase session, so there is no local preview.

## Commands

| Command | Description |
|---|---|
| `yarn install` | Installs the dependencies |
| `yarn build` | Creates the production build in `dist` |
| `yarn test` | Runs the unit tests |
| `yarn type-check` | Checks the codebase on type errors |
| `yarn lint` | Checks the codebase on style issues |
