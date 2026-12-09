// Plain-text description of the API for AI agents. No request data, so it's built once.
const TEXT = `# PackLib

PackLib shows how busy NC State's Hunt and Hill libraries are, from the libraries' own public occupancy sensors. It's a student project, not run by or affiliated with NC State Libraries.

Free to use, no key needed. Responses are cached for 5 minutes, so polling faster gains nothing. Each IP gets 60 requests a minute across /api/*, then HTTP 429. Please credit PackLib and NC State Libraries.

## GET https://packlib.srujanponnapalli.com/api/occupancy

Live headcounts now.

- library: "hunt" (default) or "hill"

Returns { at, building, levels, zones }. "at" is when the sensors were read (ISO time). building, each level and each zone is { id, name, count, share, busy }:
- count: people counted, or null if the sensor is off
- share: fraction of capacity, 0 to 1, or null
- busy: "quiet", "busy" or "packed" (NC State's own labels), or null

## GET https://packlib.srujanponnapalli.com/api/history

One day of building and per-level readings, about one every 5 minutes.

- library: "hunt" (default) or "hill"
- day: YYYY-MM-DD in America/New_York, today (default) or any of the 7 days before it. Anything else gets HTTP 400 listing the valid days.

Returns { library, day, timezone, since, readings }. "since" is the first day PackLib has any readings for. Each reading is:
- time: ISO time
- people, share: the building's headcount and share of capacity, or null
- typical: what's usual at that time of day, the median of the same weekday over the past 4 weeks (or the past 7 days while history is short). null until there's enough history to say.
- levels: people per level number, e.g. { "2": 61, "3": 100 }

A headcount under 5 isn't reliable: a sensor reading 0 doesn't mean the room is empty.

## Errors

JSON { error }. 404 unknown library, 400 bad day, 429 too many requests, 503 NC State or the history store can't be read right now.
`;

export function GET() {
  return new Response(TEXT, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
