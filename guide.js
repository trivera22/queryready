window.QR_GUIDE = [
{ id: "playbook", n: "0", title: "The interview playbook", gist: "SQL rounds test how you think out loud as much as the query itself.",
  body: `<p>Most SQL screens run 30–45 minutes with 2–4 questions that get harder. The interviewer is scoring three things: <strong>did you get a correct answer</strong>, <strong>did you check your assumptions</strong>, and <strong>could they follow your reasoning</strong>.</p>
<p><strong>A five-step routine that works:</strong></p>
<ol><li><strong>Restate the ask.</strong> "So you want one row per region, with the average score, highest first?"</li>
<li><strong>Clarify the grain and edge cases.</strong> What is one row of each table? Are there NULLs, duplicates, ties?</li>
<li><strong>Peek at the data.</strong> <code>SELECT * FROM t LIMIT 5</code> is never a wasted 10 seconds.</li>
<li><strong>Build in layers.</strong> Get the FROM/JOIN right, then filters, then the GROUP BY, then the polish. Run after each layer.</li>
<li><strong>Sanity-check the result.</strong> Does the row count make sense? Do totals add up? Say it out loud.</li></ol>
<p><strong>The order SQL actually runs in</strong> (memorise this, it explains half of all errors):</p>
<p><code>FROM / JOIN → WHERE → GROUP BY → HAVING → SELECT → window functions → DISTINCT → ORDER BY → LIMIT</code></p>`,
  example: `-- Step 3 in action: always look first\nSELECT * FROM pokemon LIMIT 5;`,
  trap: "Jumping straight into a 30-line query. If it errors you have nothing to show. Build small, run often.",
  say: "\"Before I write anything, let me check what one row of this table represents.\"" },
{ id: "select", n: "1", title: "SELECT & FROM", gist: "Ask for exactly the columns you want, from exactly one place.",
  body: `<p><code>FROM</code> picks the table, <code>SELECT</code> picks the columns. You can rename any column with <code>AS</code>, and compute new ones on the fly.</p>
<p><code>SELECT *</code> is fine for exploring, but in an answer always list the columns the question asked for, in the order it asked for them.</p>`,
  example: `SELECT name, attack, defense,\n       attack - defense AS attack_edge\nFROM pokemon;`,
  trap: "Returning extra columns. Graders (human and automatic) often compare column-for-column.",
  say: "\"I'll alias that as attack_edge so the output is self-explanatory.\"" },
{ id: "where", n: "2", title: "WHERE", gist: "The bouncer at the door: rows that fail the test never get in.",
  body: `<p><code>WHERE</code> filters individual rows <em>before</em> any grouping happens. Combine tests with <code>AND</code> / <code>OR</code>, and use parentheses whenever you mix them.</p>
<p>Handy shortcuts: <code>IN ('A','B')</code> for a list, <code>BETWEEN 10 AND 20</code> (inclusive at both ends), <code>LIKE 'Mega%'</code> for patterns.</p>`,
  example: `SELECT name, type_1, speed\nFROM pokemon\nWHERE type_1 IN ('Fire', 'Water')\n  AND (speed > 100 OR legendary = 'True');`,
  trap: "a OR b AND c means a OR (b AND c). Without parentheses you'll filter something different from what you said.",
  say: "\"I'll wrap the OR in parentheses so it doesn't bind with the AND.\"" },
{ id: "order", n: "3", title: "ORDER BY & LIMIT", gist: "Podiums and leaderboards: sort, then cut.",
  body: `<p><code>ORDER BY</code> sorts by one or more columns; add <code>DESC</code> for biggest-first. Later columns only break ties in earlier ones. <code>LIMIT n</code> keeps the first n rows <em>after</em> sorting.</p>
<p>You can sort by a column alias from SELECT, because ORDER BY runs after SELECT.</p>`,
  example: `SELECT name, total\nFROM pokemon\nORDER BY total DESC, name\nLIMIT 3;`,
  trap: "\"Top 5\" with ties at 5th place. LIMIT cuts arbitrarily. Mention it, and add a tiebreaker column.",
  say: "\"Two rows tie on total, so I'll break ties by name to make the output deterministic.\"" },
{ id: "null", n: "4", title: "NULL", gist: "Not zero, not blank: unknown. And unknown spreads.",
  body: `<p>NULL means "no value". Any comparison with NULL is neither true nor false, so <code>col = NULL</code> matches nothing. Use <code>IS NULL</code> and <code>IS NOT NULL</code>.</p>
<p>Arithmetic with NULL gives NULL. <code>COALESCE(col, 0)</code> swaps in a default. <code>COUNT(col)</code> skips NULLs; <code>COUNT(*)</code> counts every row.</p>`,
  example: `SELECT COUNT(*)      AS all_rows,\n       COUNT(type_2) AS dual_types,\n       COUNT(*) - COUNT(type_2) AS single_types\nFROM pokemon;`,
  trap: "WHERE x <> 'A' silently drops rows where x is NULL too. Interviewers love this one.",
  say: "\"Does a missing value here mean zero, or unknown? That changes whether I COALESCE it.\"" },
{ id: "agg", n: "5", title: "Aggregates", gist: "Many rows in, one number out.",
  body: `<p>The big five: <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>. With no GROUP BY they squash the whole table into one row.</p>
<p>Wrap money and averages in <code>ROUND(x, 2)</code>. In SQLite, <code>5 / 2</code> is <code>2</code> (integer division); write <code>5 * 1.0 / 2</code> or <code>100.0 * a / b</code> to get decimals.</p>`,
  example: `SELECT COUNT(*) AS pokemon,\n       ROUND(AVG(speed), 1) AS avg_speed,\n       MAX(attack) AS max_attack\nFROM pokemon;`,
  trap: "Averaging an average. The mean of per-group means is not the overall mean unless the groups are the same size.",
  say: "\"I'll multiply by 100.0 so SQLite doesn't do integer division.\"" },
{ id: "group", n: "6", title: "GROUP BY", gist: "Sort rows into buckets, then summarise each bucket.",
  body: `<p><code>GROUP BY col</code> makes one output row per distinct value of col. Every column in SELECT must either be in the GROUP BY or be inside an aggregate.</p>
<p>You can group by several columns (one row per combination), or by an expression like <code>strftime('%Y', date)</code>.</p>`,
  example: `SELECT generation, type_1, COUNT(*) AS n\nFROM pokemon\nGROUP BY generation, type_1\nORDER BY generation, n DESC;`,
  trap: "Selecting a column that isn't grouped. SQLite lets it slide and returns an arbitrary row's value; Postgres errors. Either way, it's wrong.",
  say: "\"The grain of my output is one row per generation and type.\"" },
{ id: "having", n: "7", title: "HAVING", gist: "WHERE for groups: filter after the counting is done.",
  body: `<p><code>WHERE</code> filters rows before grouping; <code>HAVING</code> filters groups after. If the condition uses an aggregate (<code>COUNT(*) &gt; 10</code>), it must go in HAVING.</p>
<p>Put everything you can in WHERE: it's clearer and lets the database throw rows away early.</p>`,
  example: `SELECT type_1, COUNT(*) AS n\nFROM pokemon\nWHERE legendary = 'False'\nGROUP BY type_1\nHAVING COUNT(*) >= 40;`,
  trap: "Writing WHERE COUNT(*) > 10. WHERE runs before groups exist, so aggregates aren't allowed there.",
  say: "\"The legendary filter is per row, so WHERE. The count filter is per group, so HAVING.\"" },
{ id: "distinct", n: "8", title: "DISTINCT", gist: "Count each thing once.",
  body: `<p><code>SELECT DISTINCT a, b</code> removes duplicate rows. <code>COUNT(DISTINCT col)</code> counts unique values. In SQLite, COUNT(DISTINCT ...) takes one expression, so for several columns, select the distinct combinations in a subquery and count those rows. Add a filter inside the subquery if you want to exclude NULLs.</p>
<p>If you reach for DISTINCT to "fix" duplicate rows after a join, stop and ask why the join duplicated them.</p>`,
  example: `SELECT COUNT(*) AS rows,\n       COUNT(DISTINCT pokedex_no) AS species\nFROM pokemon;`,
  trap: "Using DISTINCT to hide a fan-out join. It can hide real double-counting in your SUMs.",
  say: "\"Team events have one row per athlete, so I'll count distinct events.\"" },
{ id: "case", n: "9", title: "CASE", gist: "If/else that lives inside a query.",
  body: `<p><code>CASE WHEN cond THEN x WHEN cond2 THEN y ELSE z END</code> picks the first matching branch. Use it to bucket values, relabel codes, or build conditional counts.</p>
<p>The conditional-count pattern is an interview classic: <code>SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END)</code>. It turns rows into columns (a pivot).</p>`,
  example: `SELECT generation,\n       SUM(CASE WHEN legendary = 'True' THEN 1 ELSE 0 END) AS legendary,\n       SUM(CASE WHEN legendary = 'False' THEN 1 ELSE 0 END) AS regular\nFROM pokemon\nGROUP BY generation;`,
  trap: "Branch order. WHEN x >= 5 before WHEN x >= 8 means nothing ever reaches the second branch.",
  say: "\"CASE stops at the first match, so I'll order thresholds from highest down.\"" },
{ id: "join", examplePack: "pizza", n: "10", title: "JOINs", gist: "Stitch tables together on a shared key.",
  body: `<p><strong>INNER JOIN</strong> keeps rows with a match on both sides. <strong>LEFT JOIN</strong> keeps every row from the left table and fills NULLs where the right has no match. Use table aliases (<code>FROM orders AS o</code>) and always say which key you join on.</p>
<p>Before joining, know the grain: one-to-one, one-to-many or many-to-many. Joining a one-to-many relationship repeats the "one" side for each match. That's correct for line items, and a bug if you then SUM a column from the "one" side.</p>`,
  example: `SELECT o.order_date, od.pizza_id, od.quantity\nFROM orders AS o\nJOIN order_details AS od\n  ON od.order_id = o.order_id\nLIMIT 5;`,
  trap: "LEFT JOIN followed by a WHERE on the right table's column. That turns it back into an INNER JOIN. Put the condition in ON instead.",
  say: "\"Orders to details is one-to-many, so after this join each row is a line item, not an order.\"" },
{ id: "subquery", n: "11", title: "Subqueries", gist: "A query inside a query.",
  body: `<p>A <strong>scalar subquery</strong> returns one value and can sit anywhere a value can: <code>WHERE attack &gt; (SELECT AVG(attack) FROM pokemon)</code>.</p>
<p>A subquery in <code>IN (...)</code> returns a list. A subquery in FROM acts as a temporary table. A <strong>correlated</strong> subquery refers to the outer row and re-runs for each one: powerful, but often clearer as a window function.</p>`,
  example: `SELECT name, attack\nFROM pokemon\nWHERE attack > (SELECT AVG(attack) FROM pokemon)\nORDER BY attack DESC\nLIMIT 5;`,
  trap: "NOT IN (subquery) where the subquery returns a NULL. Then NOT IN matches nothing at all. Use NOT EXISTS.",
  say: "\"I'll compute the average once in a subquery and compare every row against it.\"" },
{ id: "cte", n: "12", title: "CTEs (WITH)", gist: "Name your steps. Show your working.",
  body: `<p><code>WITH step AS (SELECT ...)</code> defines a named result you can query below, like a variable. Chain several with commas. Each one should do one job: aggregate, then rank, then filter.</p>
<p>In interviews CTEs are gold: they let you build in layers, run each layer, and explain the logic top to bottom.</p>`,
  example: `WITH per_type AS (\n  SELECT type_1, AVG(total) AS avg_total\n  FROM pokemon\n  GROUP BY type_1\n)\nSELECT * FROM per_type\nWHERE avg_total > 450\nORDER BY avg_total DESC;`,
  trap: "Cramming everything into one giant nested query. It's harder to debug and harder for the interviewer to follow.",
  say: "\"First CTE totals each order, second averages those totals. Let me run just the first one.\"" },
{ id: "window", n: "13", title: "Window functions", gist: "Like GROUP BY, except every row survives.",
  body: `<p><code>fn() OVER (PARTITION BY a ORDER BY b)</code> computes across a "window" of related rows without collapsing them. The heavy hitters:</p>
<ul><li><code>ROW_NUMBER()</code>, <code>RANK()</code>, <code>DENSE_RANK()</code>: top-N per group. They differ only on ties (1,2,3 vs 1,1,3 vs 1,1,2).</li>
<li><code>SUM(x) OVER (ORDER BY d)</code>: running totals.</li>
<li><code>LAG(x)</code> / <code>LEAD(x)</code>: previous / next row's value, for period-over-period change.</li>
<li><code>AVG(x) OVER ()</code>: the overall average on every row.</li></ul>
<p>Window functions run after WHERE and GROUP BY, so to filter on one (e.g. <code>rn = 1</code>) wrap it in a CTE.</p>`,
  example: `WITH ranked AS (\n  SELECT type_1, name, total,\n         ROW_NUMBER() OVER (PARTITION BY type_1 ORDER BY total DESC) AS rn\n  FROM pokemon\n)\nSELECT type_1, name, total\nFROM ranked\nWHERE rn = 1;`,
  trap: "Putting the window function in WHERE. It hasn't been computed yet at that point. Rank in a CTE, filter outside.",
  say: "\"If there's a tie for first, do you want both rows? That decides ROW_NUMBER versus RANK.\"" },
{ id: "dates", examplePack: "coffee", n: "14", title: "Dates & times", gist: "SQLite stores dates as text, so format and compare carefully.",
  body: `<p>In SQLite, dates are usually text like <code>'2024-03-01'</code>. ISO format sorts correctly as text, so <code>date &gt;= '2024-01-01'</code> just works.</p>
<p><code>strftime(fmt, date)</code> pulls out parts: <code>'%Y'</code> year, <code>'%m'</code> month, <code>'%Y-%m'</code> year-month, <code>'%H'</code> hour, <code>'%w'</code> weekday (0 = Sunday). It returns text, so <code>CAST(... AS INTEGER)</code> when you need a number. <code>date(d, '+7 days')</code> does date maths.</p>
<p>Other databases spell these differently (<code>EXTRACT</code>, <code>DATE_TRUNC</code>), so say which dialect you're writing.</p>`,
  example: `SELECT strftime('%Y-%m', sale_date) AS month,\n       COUNT(*) AS sales\nFROM coffee_sales\nGROUP BY month\nORDER BY month;`,
  trap: "Grouping by month number alone across multiple years merges March 2024 with March 2025.",
  say: "\"This is SQLite, so I'll use strftime. In Postgres I'd write DATE_TRUNC('month', ...).\"" },
{ id: "strings", examplePack: "netflix", n: "15", title: "Text wrangling", gist: "Real data is messy. Clean it in the query.",
  body: `<p>The everyday kit: <code>LOWER</code>/<code>UPPER</code>, <code>TRIM</code>, <code>REPLACE(s, 'x', '')</code>, <code>SUBSTR(s, start, len)</code>, <code>INSTR(s, 'x')</code>, <code>LENGTH</code>, and <code>||</code> to glue strings.</p>
<p><code>CAST(x AS INTEGER)</code> or <code>AS REAL</code> turns cleaned text into numbers so it sorts and adds correctly. <code>LIKE</code> matches patterns: <code>%</code> any run of characters, <code>_</code> exactly one.</p>`,
  example: `SELECT title,\n       CAST(REPLACE(duration, ' min', '') AS INTEGER) AS minutes\nFROM titles\nWHERE duration LIKE '% min'\nLIMIT 5;`,
  trap: "Sorting numbers stored as text: '9' sorts after '10'. Cast before you sort or compare.",
  say: "\"duration is text, so I'll strip the unit and cast it before sorting.\"" }
];
