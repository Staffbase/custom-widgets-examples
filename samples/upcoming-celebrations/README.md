# staffbase / upcoming-celebrations

Lists the birthdays and work anniversaries of the next days.

## How it works

The widget sends the dates to look for to `/api/profiles/search` on the same origin and shows the matching users. The request uses the session of the viewer, so **no API token is needed. Never add one**: everyone who can open the page could read it.

## Configuration

| Setting | Description | Default |
|---|---|---|
| `birthdayfield` | ID of the profile field with the birthday. Leave empty to hide birthdays. | |
| `birthdayformat` | Format of the birthday values | `YYYY-MM-DD` |
| `anniversaryfield` | ID of the profile field with the first day of work. Leave empty to hide anniversaries. | |
| `anniversaryformat` | Format of the start date values | `YYYY-MM-DD` |
| `days` | Days to look ahead, from 0 to 31 | `14` |

- Formats combine `YYYY`, `MM` and `DD`, for example `DD.MM.YYYY`. Values must match the format exactly, including leading zeros. Leave out `YYYY` if the field has no year, for example `DD.MM.`.
- The configured fields must be text fields, and like `firstName` and `lastName` they **must be visible to all viewers**. Fields marked as internal are not returned, and searching for them fails for viewers. Test the widget with a regular user, and only make dates visible that employees agreed to share.

## Good to know

- 29 February is celebrated on 28 February in years without a leap day.
- The widget loads up to 500 users per field and shows a note if there are more.
- The behavior in the native mobile apps is unverified.

## Development

Run `yarn install`, then `yarn build`, `yarn lint`, `yarn type-check` or `yarn test`. The build creates the widget and its manifest in `dist`.
