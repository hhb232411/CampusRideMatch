
# CampusRideMatch

CampusRideMatch helps students and staff share rides between campus and nearby meeting points. Publish a trip, search by route and time, and request a seat. The publisher can accept the request, and both users can follow the trip in their personal history. English and Simplified Chinese are available in the app.

Developed for **City University of Hong Kong · DSC5003 Track 1 — Database Application Development**. The project uses Python, Flask, Jinja and SQLite, with HTML, CSS and a small amount of JavaScript.

[Run locally](#run-locally) · [Database design](#database-design) · [Performance](#performance) · [Credits](#credits)

## Interface


[![CampusRideMatch homepage with the campus illustration and route search](docs/screenshots/home.png)](docs/screenshots/home.png)

| Search trips | Trip detail |
| --- | --- |
| [![Trip search with date and route filters and available-seat results](docs/screenshots/search-trips.png)](docs/screenshots/search-trips.png) | [![Trip detail with pickup and drop-off points, time window and remaining seats](docs/screenshots/trip-detail.png)](docs/screenshots/trip-detail.png) |

[![Insights dashboard with trip totals, status distribution and route rankings](docs/screenshots/insights.png)](docs/screenshots/insights.png)

## Run locally

Use **Python 3.10+**. Open a terminal in your extracted folder that contains `app.py`. To get the project from GitHub, clone it first.

```bash
git clone https://github.com/hhb232411/CampusRideMatch.git
cd CampusRideMatch
```

Create a virtual environment inside the project folder.

```bash
python -m venv .venv
```

Activate the virtual environment using one of these commands.

| Shell | Command |
| --- | --- |
| Windows PowerShell | `.\.venv\Scripts\Activate.ps1` |
| Windows Command Prompt | `.venv\Scripts\activate.bat` |
| macOS or Linux | `source .venv/bin/activate` |

If PowerShell blocks activation, use `.\.venv\Scripts\python.exe` in place of `python` below. Install the dependencies, initialize a fresh local database, and start Flask.

```bash
python -m pip install -r requirements.txt
python -m flask --app app init-db --with-seed
python -m flask --app app audit-db
python -m flask --app app --no-debug run --host 127.0.0.1 --port 5000
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000). Use `alice`, `bob` or `carol` with the local demo password `password123`. The seed creates 20 example trips with dates relative to initialization. Each available seat is for one additional participant, separate from the publisher’s party. Notifications appear in the app.

**Use `init-db` on a fresh local copy.** It replaces the local database at `instance/campusride.sqlite`. To upgrade an existing database, use `python -m flask --app app migrate-db`. The app generates a local session key on first use. Keep `instance/` private.

### Tests

```bash
python -m unittest discover -s tests -v
```

The suite contains 34 tests and uses isolated test databases. It covers request and trip lifecycles, permissions, rollback and seat consistency, and regression checks for the evaluation queries. `audit-db` checks foreign keys and cross-table business rules for the current local database.


## Database design

Seven tables store users, fixed areas, trips, match requests, participation records, notifications and reviews. A trip may have a history of requests and participation. Accepting the last seat uses a SQLite `BEGIN IMMEDIATE` transaction to recheck availability, reserve the seat, update the trip and request, add the participant, and create a notification in one commit.

### Conceptual ER Diagram

The Chen-style model distinguishes a request to join from the resulting participation and separates the roles of reviewer and reviewee.

[![Conceptual Chen ER diagram with entities, attributes and relationships](docs/figures/conceptual-er-diagram.png)](docs/figures/conceptual-er-diagram.png)

### Relational Schema Diagram

The seven-table schema shows primary and foreign keys, including the link from `trip_participants.request_id` to `match_requests.id`.

<a href="docs/figures/relational-schema-diagram.png"><img src="docs/figures/relational-schema-diagram.png" alt="Relational schema showing table keys and references" width="530"></a>

[Editable conceptual diagram](docs/figures/conceptual-er-diagram.drawio) · [Database design and normalization](docs/DATABASE_DESIGN.md) · [Technical architecture](docs/TECHNICAL_DESIGN.md) · [Sample SQL](sql/sample_queries.sql)

## Performance

The saved experiments timed application SELECT queries and fetched all result rows at **100, 1,000 and 5,000 trips**. The reduced configuration removes eight non-unique performance indexes and retains the indexes that enforce uniqueness. Results below are ratios of reduced-configuration to full-configuration median SQL times at 5,000 trips.

| Query | Primary run | Repeat run |
| --- | ---: | ---: |
| Filtered trip search | 3.06× | 3.24× |
| Incoming requests | 2.36× | 2.54× |

[![Measured index comparison at 5,000 trips, including both recorded runs](docs/evaluation/figures/index_comparison.png)](docs/evaluation/figures/index_comparison.png)

[![Measured SQL query time across three dataset sizes](docs/evaluation/figures/query_scaling.png)](docs/evaluation/figures/query_scaling.png)

The two runs contain 31,680 recorded timings. See the [method, limitations, and raw evidence](docs/EVALUATION.md). Figure reproduction uses the optional dependencies in [requirements-evaluation.txt](requirements-evaluation.txt).

## Repository layout

| Location | Contents |
| --- | --- |
| `campusride/` | Flask routes, query code, Jinja templates and static assets |
| `schema.sql`, `seed.sql` | SQLite schema and fictional seed data |
| `sql/`, `tests/` | Example queries and automated tests |
| `docs/` | Design diagrams, screenshots and performance evidence |
| `scripts/` | Evaluation data generator, benchmark runner and figure tools |

## Credits

- Campus illustration provided by the project team.
- UI design inspired by [Tabler](https://tabler.io/).
- Built with [Flask](https://flask.palletsprojects.com/) and [SQLite](https://sqlite.org/).
- [Draw.io](https://www.drawio.com/), [Matplotlib](https://matplotlib.org/) and [Playwright](https://playwright.dev/) were used for diagrams, visualization and testing.
- OpenAI Codex was used for AI-assisted development and documentation.
