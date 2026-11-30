window.QR_PACKS = [
 {
  "id": "coffee",
  "name": "Coffee Shop Sales",
  "emoji": "☕",
  "theme": "Retail · Food & drink",
  "keywords": "coffee cafe cafe sales retail food drink beverage shop starbucks latte espresso transactions revenue",
  "kaggle": "ihelon/coffee-sales",
  "author": "Yaroslav Isaienkov",
  "license": "CC0: Public Domain",
  "blurb": "Every sale from a vending-style coffee machine in Ukraine, March 2024 to March 2025.",
  "tables": [
   {
    "name": "coffee_sales",
    "note": "One row per drink sold. amount is in UAH. customer_card is an anonymised card id (NULL for cash)."
   }
  ],
  "questions": [
   {
    "id": "coffee-1",
    "title": "Menu best-sellers",
    "level": "Easy",
    "concepts": [
     "group",
     "agg",
     "order"
    ],
    "prompt": "<p>Product wants to know which drinks sell the most. Return each <code>coffee_name</code> with the number of cups sold, most popular first.</p>",
    "columns": [
     "coffee_name",
     "cups_sold"
    ],
    "solution": "SELECT coffee_name, COUNT(*) AS cups_sold\nFROM coffee_sales\nGROUP BY coffee_name\nORDER BY cups_sold DESC;",
    "hint": "Group by the drink, count rows in each group, then sort by that count descending.",
    "followUp": "How would you show revenue next to the cup count? Would the ranking change?",
    "ordered": true
   },
   {
    "id": "coffee-2",
    "title": "Cash vs card",
    "level": "Easy",
    "concepts": [
     "group",
     "agg"
    ],
    "prompt": "<p>For each <code>payment_type</code>, return the number of sales and total revenue, rounded to 2 decimals. Sort by revenue, highest first.</p>",
    "columns": [
     "payment_type",
     "sales",
     "revenue"
    ],
    "solution": "SELECT payment_type, COUNT(*) AS sales, ROUND(SUM(amount), 2) AS revenue\nFROM coffee_sales\nGROUP BY payment_type\nORDER BY revenue DESC;",
    "hint": "Two aggregates in one SELECT is fine: COUNT(*) and ROUND(SUM(amount), 2).",
    "followUp": "Cash is under 3% of sales. If you were asked to drop cash entirely, what extra numbers would you want first?",
    "ordered": true
   },
   {
    "id": "coffee-3",
    "title": "Monthly revenue",
    "level": "Medium",
    "concepts": [
     "dates",
     "group"
    ],
    "prompt": "<p>Finance wants revenue by month. Return <code>month</code> as <code>YYYY-MM</code> and revenue rounded to 2 decimals, in calendar order.</p>",
    "columns": [
     "month",
     "revenue"
    ],
    "solution": "SELECT strftime('%Y-%m', sale_date) AS month,\n       ROUND(SUM(amount), 2) AS revenue\nFROM coffee_sales\nGROUP BY month\nORDER BY month;",
    "hint": "SQLite formats dates with strftime('%Y-%m', sale_date). substr(sale_date, 1, 7) also works because dates are stored as text.",
    "followUp": "March appears twice (2024 and 2025). Why does grouping by year-month instead of month name matter here?",
    "ordered": true
   },
   {
    "id": "coffee-4",
    "title": "Rush hour",
    "level": "Medium",
    "concepts": [
     "dates",
     "group",
     "order"
    ],
    "prompt": "<p>When is the machine busiest? Return each hour of the day (0–23, as a number) with the number of sales. Show only hours with <strong>more than 200</strong> sales, busiest first.</p>",
    "columns": [
     "hour",
     "sales"
    ],
    "solution": "SELECT CAST(strftime('%H', sale_time) AS INTEGER) AS hour,\n       COUNT(*) AS sales\nFROM coffee_sales\nGROUP BY hour\nHAVING COUNT(*) > 200\nORDER BY sales DESC;",
    "hint": "strftime('%H', ...) returns text like '10'. CAST it to INTEGER. A filter on COUNT(*) belongs in HAVING.",
    "followUp": "How would you find the busiest hour separately for weekdays and weekends?",
    "ordered": true
   },
   {
    "id": "coffee-5",
    "title": "Loyal regulars",
    "level": "Hard",
    "concepts": [
     "group",
     "having",
     "order",
     "null"
    ],
    "prompt": "<p>Marketing wants the 10 most loyal card customers. Return <code>customer_card</code>, number of visits (sales), and total spent rounded to 2 decimals. Ignore cash sales. Sort by visits, then total spent, both descending, and return the top 10.</p>",
    "columns": [
     "customer_card",
     "visits",
     "total_spent"
    ],
    "solution": "SELECT customer_card, COUNT(*) AS visits, ROUND(SUM(amount), 2) AS total_spent\nFROM coffee_sales\nWHERE customer_card IS NOT NULL\nGROUP BY customer_card\nORDER BY visits DESC, total_spent DESC\nLIMIT 10;",
    "hint": "Cash sales have no card, so filter them out with IS NOT NULL. Then GROUP BY the card and use LIMIT 10.",
    "followUp": "What if two customers tie on visits and spend? How would you make the top 10 deterministic?",
    "ordered": true
   },
   {
    "id": "coffee-6",
    "title": "Running revenue",
    "level": "Hard",
    "concepts": [
     "window",
     "cte",
     "dates"
    ],
    "prompt": "<p>Build a cumulative revenue chart. For each month (<code>YYYY-MM</code>), return that month's revenue and the running total of revenue so far, both rounded to 2 decimals, in calendar order.</p>",
    "columns": [
     "month",
     "revenue",
     "running_revenue"
    ],
    "solution": "WITH monthly AS (\n  SELECT strftime('%Y-%m', sale_date) AS month, SUM(amount) AS revenue\n  FROM coffee_sales\n  GROUP BY month\n)\nSELECT month,\n       ROUND(revenue, 2) AS revenue,\n       ROUND(SUM(revenue) OVER (ORDER BY month), 2) AS running_revenue\nFROM monthly\nORDER BY month;",
    "hint": "Aggregate to months first (a CTE helps), then put SUM(revenue) OVER (ORDER BY month) on top.",
    "followUp": "How would you change this to show month-over-month growth % instead? (Look for LAG.)",
    "ordered": true
   }
  ]
 },
 {
  "id": "pizza",
  "name": "Pizza Place Orders",
  "emoji": "🍕",
  "theme": "Restaurants · Multi-table",
  "keywords": "pizza restaurant food orders sales menu joins delivery fast food",
  "kaggle": "mysarahmadbhat/pizza-place-sales",
  "author": "Sarah Bhat (Maven Analytics)",
  "license": "CC0: Public Domain",
  "blurb": "A pizza restaurant's orders, Jan–Mar 2015 (trimmed from the full year). Four related tables: great for joins.",
  "tables": [
   {
    "name": "orders",
    "note": "One row per order, with date and time."
   },
   {
    "name": "order_details",
    "note": "One row per pizza line on an order. quantity is how many of that pizza."
   },
   {
    "name": "pizzas",
    "note": "One row per pizza and size (S, M, L, XL, XXL) with its price in USD."
   },
   {
    "name": "pizza_types",
    "note": "One row per pizza recipe: name, category and ingredients."
   }
  ],
  "questions": [
   {
    "id": "pizza-1",
    "title": "Menu by category",
    "level": "Easy",
    "concepts": [
     "group",
     "agg",
     "order"
    ],
    "prompt": "<p>How many pizza recipes are in each <code>category</code>? Sort by count descending, then category name.</p>",
    "columns": [
     "category",
     "recipes"
    ],
    "solution": "SELECT category, COUNT(*) AS recipes\nFROM pizza_types\nGROUP BY category\nORDER BY recipes DESC, category;",
    "hint": "Everything you need is in pizza_types.",
    "followUp": "How would you list the recipe names in each category on one line? (GROUP_CONCAT)",
    "ordered": true
   },
   {
    "id": "pizza-2",
    "title": "Busiest days",
    "level": "Easy",
    "concepts": [
     "group",
     "order"
    ],
    "prompt": "<p>Which 5 dates had the most orders? Return <code>order_date</code> and the number of orders. Break ties by the earlier date.</p>",
    "columns": [
     "order_date",
     "orders"
    ],
    "solution": "SELECT order_date, COUNT(*) AS orders\nFROM orders\nGROUP BY order_date\nORDER BY orders DESC, order_date\nLIMIT 5;",
    "hint": "Count rows of orders per date, sort descending, LIMIT 5.",
    "followUp": "Would you expect weekends to dominate? How would you check by weekday?",
    "ordered": true
   },
   {
    "id": "pizza-3",
    "title": "Revenue by size",
    "level": "Medium",
    "concepts": [
     "join",
     "group"
    ],
    "prompt": "<p>What's the revenue for each pizza <code>size</code>? Revenue is <code>quantity × price</code>. Return size and revenue rounded to 2 decimals, highest first.</p>",
    "columns": [
     "size",
     "revenue"
    ],
    "solution": "SELECT p.size, ROUND(SUM(od.quantity * p.price), 2) AS revenue\nFROM order_details AS od\nJOIN pizzas AS p ON p.pizza_id = od.pizza_id\nGROUP BY p.size\nORDER BY revenue DESC;",
    "hint": "Prices live in pizzas, quantities in order_details. Join on pizza_id and SUM(quantity * price).",
    "followUp": "Why multiply inside SUM rather than SUM(quantity) * SUM(price)?",
    "ordered": true
   },
   {
    "id": "pizza-4",
    "title": "Top 5 pizzas by revenue",
    "level": "Medium",
    "concepts": [
     "join",
     "group",
     "order"
    ],
    "prompt": "<p>Which 5 pizza recipes earned the most? Return the pizza <code>name</code> and revenue rounded to 2 decimals. All sizes of a recipe count together.</p>",
    "columns": [
     "name",
     "revenue"
    ],
    "solution": "SELECT pt.name, ROUND(SUM(od.quantity * p.price), 2) AS revenue\nFROM order_details AS od\nJOIN pizzas AS p ON p.pizza_id = od.pizza_id\nJOIN pizza_types AS pt ON pt.pizza_type_id = p.pizza_type_id\nGROUP BY pt.name\nORDER BY revenue DESC\nLIMIT 5;",
    "hint": "Chain two joins: order_details → pizzas (pizza_id) → pizza_types (pizza_type_id).",
    "followUp": "How would you return the bottom 5 instead, and would you recommend removing them from the menu?",
    "ordered": true
   },
   {
    "id": "pizza-5",
    "title": "Average order value",
    "level": "Hard",
    "concepts": [
     "cte",
     "join",
     "agg",
     "subquery"
    ],
    "prompt": "<p>What's the average order value? First total each order (sum of quantity × price), then average those totals. Return one number, <code>avg_order_value</code>, rounded to 2 decimals.</p>",
    "columns": [
     "avg_order_value"
    ],
    "solution": "WITH order_totals AS (\n  SELECT od.order_id, SUM(od.quantity * p.price) AS total\n  FROM order_details AS od\n  JOIN pizzas AS p ON p.pizza_id = od.pizza_id\n  GROUP BY od.order_id\n)\nSELECT ROUND(AVG(total), 2) AS avg_order_value\nFROM order_totals;",
    "hint": "AVG over line items is not the same as AVG over orders. Aggregate per order in a CTE first, then average.",
    "followUp": "Why would AVG(quantity * price) straight from the joined rows give a smaller, wrong number?",
    "ordered": true
   },
   {
    "id": "pizza-6",
    "title": "Best seller per category",
    "level": "Hard",
    "concepts": [
     "window",
     "cte",
     "join"
    ],
    "prompt": "<p>For each <code>category</code>, return the single pizza <code>name</code> that sold the most units (sum of quantity), with its units. Sort by category.</p>",
    "columns": [
     "category",
     "name",
     "units"
    ],
    "solution": "WITH units AS (\n  SELECT pt.category, pt.name, SUM(od.quantity) AS units\n  FROM order_details AS od\n  JOIN pizzas AS p ON p.pizza_id = od.pizza_id\n  JOIN pizza_types AS pt ON pt.pizza_type_id = p.pizza_type_id\n  GROUP BY pt.category, pt.name\n), ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC) AS rn\n  FROM units\n)\nSELECT category, name, units\nFROM ranked\nWHERE rn = 1\nORDER BY category;",
    "hint": "Total units per (category, name) first. Then ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC) and keep rn = 1.",
    "followUp": "What changes if two pizzas tie for first? Compare ROW_NUMBER, RANK and DENSE_RANK.",
    "ordered": true
   }
  ]
 },
 {
  "id": "netflix",
  "name": "Netflix Titles",
  "emoji": "🎬",
  "theme": "Entertainment · Streaming",
  "keywords": "netflix movies tv shows streaming entertainment film series media television",
  "kaggle": "shivamb/netflix-shows",
  "author": "Shivam Bansal",
  "license": "CC0: Public Domain",
  "blurb": "Every movie and TV show on Netflix as of 2021, with country, rating and genres.",
  "tables": [
   {
    "name": "titles",
    "note": "One row per title. date_added is YYYY-MM-DD. duration is text like '90 min' or '2 Seasons'. country and listed_in can hold several comma-separated values. Missing values are NULL."
   }
  ],
  "questions": [
   {
    "id": "netflix-1",
    "title": "Movies vs shows",
    "level": "Easy",
    "concepts": [
     "group",
     "agg"
    ],
    "prompt": "<p>How many titles of each <code>type</code> are there? Sort by count, highest first.</p>",
    "columns": [
     "type",
     "titles"
    ],
    "solution": "SELECT type, COUNT(*) AS titles\nFROM titles\nGROUP BY type\nORDER BY titles DESC;",
    "hint": "GROUP BY type with COUNT(*).",
    "followUp": "What share of the catalog is TV? How would you compute the percentage in SQL?",
    "ordered": true
   },
   {
    "id": "netflix-2",
    "title": "Recent Korean shows",
    "level": "Easy",
    "concepts": [
     "where",
     "order"
    ],
    "prompt": "<p>List TV shows whose <code>country</code> is exactly <code>'South Korea'</code> and were released in 2020 or later. Return title and release_year, newest first, then title A–Z.</p>",
    "columns": [
     "title",
     "release_year"
    ],
    "solution": "SELECT title, release_year\nFROM titles\nWHERE type = 'TV Show'\n  AND country = 'South Korea'\n  AND release_year >= 2020\nORDER BY release_year DESC, title;",
    "hint": "Three conditions joined with AND.",
    "followUp": "Co-productions have country values like 'South Korea, United States'. How would you include those? (LIKE '%South Korea%')",
    "ordered": true
   },
   {
    "id": "netflix-3",
    "title": "Missing directors",
    "level": "Medium",
    "concepts": [
     "null",
     "group",
     "case"
    ],
    "prompt": "<p>Data quality check: for each <code>type</code>, count total titles and how many have no director. Return type, total, missing_director.</p>",
    "columns": [
     "type",
     "total",
     "missing_director"
    ],
    "solution": "SELECT type,\n       COUNT(*) AS total,\n       SUM(CASE WHEN director IS NULL THEN 1 ELSE 0 END) AS missing_director\nFROM titles\nGROUP BY type\nORDER BY type;",
    "hint": "COUNT(*) counts all rows; COUNT(director) skips NULLs. Either subtract them, or SUM a CASE WHEN director IS NULL.",
    "followUp": "Why are directors missing so much more often for TV shows?",
    "ordered": true
   },
   {
    "id": "netflix-4",
    "title": "Catalog growth by year added",
    "level": "Medium",
    "concepts": [
     "dates",
     "group",
     "where"
    ],
    "prompt": "<p>How many titles were added each year from 2015 to 2021? Return <code>year_added</code> as an integer and the count, oldest first.</p>",
    "columns": [
     "year_added",
     "titles_added"
    ],
    "solution": "SELECT CAST(strftime('%Y', date_added) AS INTEGER) AS year_added,\n       COUNT(*) AS titles_added\nFROM titles\nWHERE date_added >= '2015-01-01'\nGROUP BY year_added\nORDER BY year_added;",
    "hint": "Pull the year with strftime('%Y', date_added). Filter before grouping. NULL dates drop out of the comparison by themselves.",
    "followUp": "2021 looks lower. What's a likely reason that isn't a real slowdown?",
    "ordered": true
   },
   {
    "id": "netflix-5",
    "title": "Longest movies",
    "level": "Hard",
    "concepts": [
     "strings",
     "where",
     "order"
    ],
    "prompt": "<p><code>duration</code> is text like <code>'90 min'</code>. Find the 5 longest movies. Return title and <code>minutes</code> as an integer, longest first, then title.</p>",
    "columns": [
     "title",
     "minutes"
    ],
    "solution": "SELECT title,\n       CAST(REPLACE(duration, ' min', '') AS INTEGER) AS minutes\nFROM titles\nWHERE type = 'Movie' AND duration LIKE '% min'\nORDER BY minutes DESC, title\nLIMIT 5;",
    "hint": "Strip the ' min' suffix with REPLACE, then CAST AS INTEGER. Sorting the text column directly gives '99 min' > '312 min'.",
    "followUp": "Why does ORDER BY duration DESC (the raw text) give the wrong answer?",
    "ordered": true
   },
   {
    "id": "netflix-6",
    "title": "Top director each decade",
    "level": "Hard",
    "concepts": [
     "window",
     "cte",
     "group",
     "null"
    ],
    "prompt": "<p>For each release decade from 1990s onward (<code>decade</code> = 1990, 2000, 2010, 2020), find the director with the most <strong>movies</strong>. Ignore titles with no director, and break ties alphabetically. Return decade, director, movies.</p>",
    "columns": [
     "decade",
     "director",
     "movies"
    ],
    "solution": "WITH counts AS (\n  SELECT (release_year / 10) * 10 AS decade, director, COUNT(*) AS movies\n  FROM titles\n  WHERE type = 'Movie' AND director IS NOT NULL AND release_year >= 1990\n  GROUP BY decade, director\n), ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY decade ORDER BY movies DESC, director) AS rn\n  FROM counts\n)\nSELECT decade, director, movies\nFROM ranked\nWHERE rn = 1\nORDER BY decade;",
    "hint": "Integer division buckets years: (release_year / 10) * 10. Count per (decade, director), then ROW_NUMBER per decade.",
    "followUp": "Some director values list two people. How would that affect this answer?",
    "ordered": true
   }
  ]
 },
 {
  "id": "pokemon",
  "name": "Pokémon Stats",
  "emoji": "⚡",
  "theme": "Gaming",
  "keywords": "pokemon games gaming video games anime nintendo stats characters",
  "kaggle": "abcsds/pokemon",
  "author": "Alberto Barradas",
  "license": "CC0: Public Domain",
  "blurb": "800 Pokémon (generations 1–6, including Mega forms) with types and battle stats.",
  "tables": [
   {
    "name": "pokemon",
    "note": "One row per Pokémon form. Mega forms share pokedex_no with their base form. type_2 is NULL for single-type Pokémon. legendary is 'True' or 'False' (text)."
   }
  ],
  "questions": [
   {
    "id": "pokemon-1",
    "title": "Fastest ten",
    "level": "Easy",
    "concepts": [
     "order",
     "select"
    ],
    "prompt": "<p>Return the 10 fastest Pokémon: name and speed, fastest first, ties broken by name.</p>",
    "columns": [
     "name",
     "speed"
    ],
    "solution": "SELECT name, speed\nFROM pokemon\nORDER BY speed DESC, name\nLIMIT 10;",
    "hint": "ORDER BY speed DESC, then name, and LIMIT 10.",
    "followUp": "How would you exclude Mega forms? (Hint: look at the names.)",
    "ordered": true
   },
   {
    "id": "pokemon-2",
    "title": "Single-type Fire",
    "level": "Easy",
    "concepts": [
     "where",
     "null",
     "order"
    ],
    "prompt": "<p>List Pokémon whose <code>type_1</code> is Fire and that have <strong>no</strong> second type. Return name and total, highest total first, then name.</p>",
    "columns": [
     "name",
     "total"
    ],
    "solution": "SELECT name, total\nFROM pokemon\nWHERE type_1 = 'Fire' AND type_2 IS NULL\nORDER BY total DESC, name;",
    "hint": "A missing second type is NULL. Test it with IS NULL, not = ''.",
    "followUp": "What would type_2 = NULL return, and why?",
    "ordered": true
   },
   {
    "id": "pokemon-3",
    "title": "Strongest types",
    "level": "Medium",
    "concepts": [
     "group",
     "having",
     "agg"
    ],
    "prompt": "<p>For each primary type (<code>type_1</code>) with <strong>at least 30</strong> Pokémon, return the count and the average <code>total</code> rounded to 1 decimal. Highest average first.</p>",
    "columns": [
     "type_1",
     "pokemon",
     "avg_total"
    ],
    "solution": "SELECT type_1, COUNT(*) AS pokemon, ROUND(AVG(total), 1) AS avg_total\nFROM pokemon\nGROUP BY type_1\nHAVING COUNT(*) >= 30\nORDER BY avg_total DESC;",
    "hint": "The 'at least 30' filter is on a group count, so it goes in HAVING.",
    "followUp": "Would excluding legendaries change the top type? Write the query.",
    "ordered": true
   },
   {
    "id": "pokemon-4",
    "title": "Legendaries per generation",
    "level": "Medium",
    "concepts": [
     "case",
     "group"
    ],
    "prompt": "<p>For each <code>generation</code>, return the number of Pokémon and the number that are legendary. Sort by generation.</p>",
    "columns": [
     "generation",
     "pokemon",
     "legendaries"
    ],
    "solution": "SELECT generation,\n       COUNT(*) AS pokemon,\n       SUM(CASE WHEN legendary = 'True' THEN 1 ELSE 0 END) AS legendaries\nFROM pokemon\nGROUP BY generation\nORDER BY generation;",
    "hint": "legendary is text. A conditional count is SUM(CASE WHEN legendary = 'True' THEN 1 ELSE 0 END).",
    "followUp": "How would you show legendaries as a percentage of each generation?",
    "ordered": true
   },
   {
    "id": "pokemon-5",
    "title": "Above their type's average",
    "level": "Hard",
    "concepts": [
     "subquery",
     "cte",
     "join"
    ],
    "prompt": "<p>Find Pokémon of primary type Dragon whose <code>attack</code> is above the average attack of <strong>all Dragon-type</strong> Pokémon (by type_1). Return name and attack, highest first, then name.</p>",
    "columns": [
     "name",
     "attack"
    ],
    "solution": "SELECT name, attack\nFROM pokemon\nWHERE type_1 = 'Dragon'\n  AND attack > (SELECT AVG(attack) FROM pokemon WHERE type_1 = 'Dragon')\nORDER BY attack DESC, name;",
    "hint": "A scalar subquery in WHERE can compute the Dragon average: (SELECT AVG(attack) FROM pokemon WHERE type_1 = 'Dragon').",
    "followUp": "Generalise it: return every Pokémon above its own type's average. (Correlated subquery or window AVG.)",
    "ordered": true
   },
   {
    "id": "pokemon-6",
    "title": "Top 3 per type",
    "level": "Hard",
    "concepts": [
     "window",
     "cte"
    ],
    "prompt": "<p>For the primary types Water, Fire and Grass, return the top 3 Pokémon by <code>total</code> within each type. Break ties by name. Return type_1, name, total, and rank_in_type (1–3), sorted by type then rank.</p>",
    "columns": [
     "type_1",
     "name",
     "total",
     "rank_in_type"
    ],
    "solution": "WITH ranked AS (\n  SELECT type_1, name, total,\n         ROW_NUMBER() OVER (PARTITION BY type_1 ORDER BY total DESC, name) AS rank_in_type\n  FROM pokemon\n  WHERE type_1 IN ('Water', 'Fire', 'Grass')\n)\nSELECT type_1, name, total, rank_in_type\nFROM ranked\nWHERE rank_in_type <= 3\nORDER BY type_1, rank_in_type;",
    "hint": "You can't filter on a window function in WHERE of the same query. Rank in a CTE, then filter outside.",
    "followUp": "Why can't you write WHERE ROW_NUMBER() OVER (...) <= 3 directly?",
    "ordered": true
   }
  ]
 },
 {
  "id": "happiness",
  "name": "World Happiness 2021",
  "emoji": "🌍",
  "theme": "Society · Economics",
  "keywords": "happiness world countries wellbeing economics gdp society global report life quality",
  "kaggle": "ajaypalsinghlo/world-happiness-report-2021",
  "author": "Ajaypal Singh",
  "license": "CC0: Public Domain",
  "blurb": "The 2021 World Happiness Report: 149 countries scored on life satisfaction and its drivers.",
  "tables": [
   {
    "name": "happiness",
    "note": "One row per country. ladder_score is the happiness score (0–10). Other columns are the report's explanatory factors."
   }
  ],
  "questions": [
   {
    "id": "happy-1",
    "title": "Happiest ten",
    "level": "Easy",
    "concepts": [
     "order",
     "select"
    ],
    "prompt": "<p>Return the 10 happiest countries by <code>ladder_score</code>: country and ladder_score, highest first.</p>",
    "columns": [
     "country",
     "ladder_score"
    ],
    "solution": "SELECT country, ladder_score\nFROM happiness\nORDER BY ladder_score DESC\nLIMIT 10;",
    "hint": "ORDER BY ... DESC with LIMIT 10.",
    "followUp": "How would you return the 10 least happy instead, without re-sorting by hand?",
    "ordered": true
   },
   {
    "id": "happy-2",
    "title": "Regional averages",
    "level": "Easy",
    "concepts": [
     "group",
     "agg"
    ],
    "prompt": "<p>For each <code>region</code>, return the number of countries and the average ladder score rounded to 2 decimals. Highest average first.</p>",
    "columns": [
     "region",
     "countries",
     "avg_score"
    ],
    "solution": "SELECT region, COUNT(*) AS countries, ROUND(AVG(ladder_score), 2) AS avg_score\nFROM happiness\nGROUP BY region\nORDER BY avg_score DESC;",
    "hint": "GROUP BY region with COUNT(*) and ROUND(AVG(...), 2).",
    "followUp": "North America and ANZ has only 4 countries. Is its average trustworthy?",
    "ordered": true
   },
   {
    "id": "happy-3",
    "title": "Happiness tiers",
    "level": "Medium",
    "concepts": [
     "case",
     "group"
    ],
    "prompt": "<p>Bucket countries into tiers: <code>'High'</code> (score ≥ 6.5), <code>'Middle'</code> (≥ 5) and <code>'Low'</code> (below 5). Return tier and number of countries, ordered High, Middle, Low.</p>",
    "columns": [
     "tier",
     "countries"
    ],
    "solution": "SELECT CASE WHEN ladder_score >= 6.5 THEN 'High'\n            WHEN ladder_score >= 5 THEN 'Middle'\n            ELSE 'Low' END AS tier,\n       COUNT(*) AS countries\nFROM happiness\nGROUP BY tier\nORDER BY MIN(ladder_score) DESC;",
    "hint": "CASE checks conditions top to bottom, so order them from highest threshold down. To sort tiers logically, sort by MIN(ladder_score) DESC or another CASE.",
    "followUp": "Why does the order of WHEN branches matter here?",
    "ordered": true
   },
   {
    "id": "happy-4",
    "title": "Rich but unhappy",
    "level": "Medium",
    "concepts": [
     "where",
     "subquery",
     "order"
    ],
    "prompt": "<p>Find countries with above-average <code>log_gdp_per_capita</code> but below-average <code>ladder_score</code> (averages across all countries). Return country, log_gdp_per_capita and ladder_score, lowest score first.</p>",
    "columns": [
     "country",
     "log_gdp_per_capita",
     "ladder_score"
    ],
    "solution": "SELECT country, log_gdp_per_capita, ladder_score\nFROM happiness\nWHERE log_gdp_per_capita > (SELECT AVG(log_gdp_per_capita) FROM happiness)\n  AND ladder_score < (SELECT AVG(ladder_score) FROM happiness)\nORDER BY ladder_score;",
    "hint": "Two scalar subqueries, one per average.",
    "followUp": "How would a CTE that computes both averages once make this cleaner?",
    "ordered": true
   },
   {
    "id": "happy-5",
    "title": "Best in region",
    "level": "Hard",
    "concepts": [
     "window",
     "cte"
    ],
    "prompt": "<p>Return the happiest country in each region: region, country, ladder_score. Sort by ladder_score descending.</p>",
    "columns": [
     "region",
     "country",
     "ladder_score"
    ],
    "solution": "WITH ranked AS (\n  SELECT region, country, ladder_score,\n         RANK() OVER (PARTITION BY region ORDER BY ladder_score DESC) AS rk\n  FROM happiness\n)\nSELECT region, country, ladder_score\nFROM ranked\nWHERE rk = 1\nORDER BY ladder_score DESC;",
    "hint": "Rank within each region with a window function partitioned by region, then keep rank 1.",
    "followUp": "A GROUP BY with MAX(ladder_score) gets the score but not the country. Why?",
    "ordered": true
   },
   {
    "id": "happy-6",
    "title": "Gap to region leader",
    "level": "Hard",
    "concepts": [
     "window"
    ],
    "prompt": "<p>For every country in <code>'Western Europe'</code>, show its score and how far it is below the region's top score (<code>gap</code>, rounded to 3 decimals). Sort by score descending.</p>",
    "columns": [
     "country",
     "ladder_score",
     "gap"
    ],
    "solution": "SELECT country, ladder_score,\n       ROUND(MAX(ladder_score) OVER () - ladder_score, 3) AS gap\nFROM happiness\nWHERE region = 'Western Europe'\nORDER BY ladder_score DESC;",
    "hint": "MAX(ladder_score) OVER () gives the max across all rows that survive WHERE, on every row.",
    "followUp": "How would you do this for all regions at once? (PARTITION BY region.)",
    "ordered": true
   }
  ]
 },
 {
  "id": "unicorns",
  "name": "Unicorn Startups",
  "emoji": "🦄",
  "theme": "Business · Startups · Finance",
  "keywords": "startups unicorn companies business venture capital finance tech valuation investors funding",
  "kaggle": "deepcontractor/unicorn-companies-dataset",
  "author": "Deep Contractor",
  "license": "CC0: Public Domain",
  "blurb": "1,037 private companies valued at $1B+ (as of 2022), with funding, industry and location.",
  "tables": [
   {
    "name": "unicorns",
    "note": "One row per company. valuation_b and total_raised_b are in billions of USD (cleaned from text like '$140' and '$604.5M'). date_joined is when it hit $1B."
   }
  ],
  "questions": [
   {
    "id": "unicorns-1",
    "title": "Biggest unicorns",
    "level": "Easy",
    "concepts": [
     "order"
    ],
    "prompt": "<p>Return the 5 most valuable companies: company, country and valuation_b, highest first.</p>",
    "columns": [
     "company",
     "country",
     "valuation_b"
    ],
    "solution": "SELECT company, country, valuation_b\nFROM unicorns\nORDER BY valuation_b DESC\nLIMIT 5;",
    "hint": "Sort by valuation descending and LIMIT 5.",
    "followUp": "What's a risk of using ORDER BY ... LIMIT when there are ties at the cutoff?",
    "ordered": true
   },
   {
    "id": "unicorns-2",
    "title": "Unicorns by country",
    "level": "Easy",
    "concepts": [
     "group",
     "having"
    ],
    "prompt": "<p>Which countries have <strong>at least 20</strong> unicorns? Return country and count, most first.</p>",
    "columns": [
     "country",
     "unicorns"
    ],
    "solution": "SELECT country, COUNT(*) AS unicorns\nFROM unicorns\nGROUP BY country\nHAVING COUNT(*) >= 20\nORDER BY unicorns DESC;",
    "hint": "Filter on the group count with HAVING.",
    "followUp": "What does the gap between the US and everyone else tell you?",
    "ordered": true
   },
   {
    "id": "unicorns-3",
    "title": "Speed to $1B",
    "level": "Medium",
    "concepts": [
     "dates",
     "group",
     "where"
    ],
    "prompt": "<p>How many years does it take to become a unicorn? For each industry with at least 40 companies, return the average of (year joined − founded_year) rounded to 1 decimal. Skip companies with no founded_year. Fastest first.</p>",
    "columns": [
     "industry",
     "companies",
     "avg_years"
    ],
    "solution": "SELECT industry,\n       COUNT(*) AS companies,\n       ROUND(AVG(CAST(strftime('%Y', date_joined) AS INTEGER) - founded_year), 1) AS avg_years\nFROM unicorns\nWHERE founded_year IS NOT NULL\nGROUP BY industry\nHAVING COUNT(*) >= 40\nORDER BY avg_years;",
    "hint": "strftime('%Y', date_joined) gives the year as text; CAST it. Filter NULL founded_year in WHERE, the count in HAVING.",
    "followUp": "Why filter founded_year before grouping instead of after?",
    "ordered": true
   },
   {
    "id": "unicorns-4",
    "title": "Capital efficiency",
    "level": "Medium",
    "concepts": [
     "where",
     "null",
     "order"
    ],
    "prompt": "<p>Which companies turned the least funding into the most value? Return the top 5 by <code>valuation_b / total_raised_b</code> as <code>multiple</code> (rounded to 1 decimal), only where total_raised_b is at least 0.1. Highest first.</p>",
    "columns": [
     "company",
     "valuation_b",
     "total_raised_b",
     "multiple"
    ],
    "solution": "SELECT company, valuation_b, total_raised_b,\n       ROUND(valuation_b / total_raised_b, 1) AS multiple\nFROM unicorns\nWHERE total_raised_b >= 0.1\nORDER BY multiple DESC\nLIMIT 5;",
    "hint": "Guard the division with a WHERE filter. NULL total_raised_b drops out automatically.",
    "followUp": "What would happen dividing by a tiny or zero total_raised_b with no filter?",
    "ordered": true
   },
   {
    "id": "unicorns-5",
    "title": "Unicorns minted per year",
    "level": "Hard",
    "concepts": [
     "dates",
     "window",
     "cte"
    ],
    "prompt": "<p>For each year a company joined (<code>year_joined</code>, integer), return how many joined that year and the cumulative number of unicorns up to and including that year. Oldest first.</p>",
    "columns": [
     "year_joined",
     "new_unicorns",
     "cumulative"
    ],
    "solution": "WITH yearly AS (\n  SELECT CAST(strftime('%Y', date_joined) AS INTEGER) AS year_joined, COUNT(*) AS new_unicorns\n  FROM unicorns\n  GROUP BY year_joined\n)\nSELECT year_joined, new_unicorns,\n       SUM(new_unicorns) OVER (ORDER BY year_joined) AS cumulative\nFROM yearly\nORDER BY year_joined;",
    "hint": "Group by year first, then a running SUM(...) OVER (ORDER BY year_joined).",
    "followUp": "2021 is a huge spike. What would you ask the stakeholder before reading too much into it?",
    "ordered": true
   },
   {
    "id": "unicorns-6",
    "title": "Top city per country",
    "level": "Hard",
    "concepts": [
     "window",
     "cte",
     "group"
    ],
    "prompt": "<p>For the 3 countries with the most unicorns, find the city with the most unicorns in each. Return country, city, unicorns. Sort by unicorns descending.</p>",
    "columns": [
     "country",
     "city",
     "unicorns"
    ],
    "solution": "WITH top_countries AS (\n  SELECT country FROM unicorns\n  GROUP BY country\n  ORDER BY COUNT(*) DESC\n  LIMIT 3\n), city_counts AS (\n  SELECT country, city, COUNT(*) AS unicorns,\n         ROW_NUMBER() OVER (PARTITION BY country ORDER BY COUNT(*) DESC, city) AS rn\n  FROM unicorns\n  WHERE country IN (SELECT country FROM top_countries)\n  GROUP BY country, city\n)\nSELECT country, city, unicorns\nFROM city_counts\nWHERE rn = 1\nORDER BY unicorns DESC;",
    "hint": "Two steps: pick the top 3 countries (CTE with LIMIT 3), then rank cities inside them with ROW_NUMBER.",
    "followUp": "Window functions run after GROUP BY. That's why ORDER BY COUNT(*) works inside OVER here. Can you explain the order of evaluation?",
    "ordered": true
   }
  ]
 },
 {
  "id": "olympics",
  "name": "Summer Olympic Medals",
  "emoji": "🏅",
  "theme": "Sports",
  "keywords": "olympics sports medals athletes games competition summer athletics swimming country",
  "kaggle": "divyansh22/summer-olympics-medals",
  "author": "Divyansh Agrawal",
  "license": "CC0: Public Domain",
  "blurb": "Every medal awarded at the Summer Olympics 1996–2008 (trimmed from 1976–2008). Team events give one row per athlete.",
  "tables": [
   {
    "name": "medals",
    "note": "One row per athlete per medal. A relay or team gold appears once for each team member, so count events carefully."
   }
  ],
  "questions": [
   {
    "id": "olympics-1",
    "title": "Medal table 2008",
    "level": "Easy",
    "concepts": [
     "where",
     "group",
     "order"
    ],
    "prompt": "<p>In <code>year = 2008</code>, which 10 countries won the most medal rows? Return country and medals, most first, ties by country.</p>",
    "columns": [
     "country",
     "medals"
    ],
    "solution": "SELECT country, COUNT(*) AS medals\nFROM medals\nWHERE year = 2008\nGROUP BY country\nORDER BY medals DESC, country\nLIMIT 10;",
    "hint": "Filter the year in WHERE, then GROUP BY country.",
    "followUp": "Every member of a team gets a row. Is this a fair medal table?",
    "ordered": true
   },
   {
    "id": "olympics-2",
    "title": "Medals by gender",
    "level": "Easy",
    "concepts": [
     "group",
     "agg"
    ],
    "prompt": "<p>For each <code>year</code> and <code>gender</code>, count medal rows. Sort by year then gender.</p>",
    "columns": [
     "year",
     "gender",
     "medals"
    ],
    "solution": "SELECT year, gender, COUNT(*) AS medals\nFROM medals\nGROUP BY year, gender\nORDER BY year, gender;",
    "hint": "Group by two columns at once.",
    "followUp": "How would you pivot this so Men and Women are columns? (CASE inside SUM)",
    "ordered": true
   },
   {
    "id": "olympics-3",
    "title": "Real gold medal count",
    "level": "Medium",
    "concepts": [
     "distinct",
     "where",
     "group"
    ],
    "prompt": "<p>Team events inflate counts. Count each gold <strong>event</strong> once: for 2008, return the top 5 countries by number of distinct gold events (an event is identified by <code>discipline</code> + <code>event</code> + <code>gender</code>). Ties by country.</p>",
    "columns": [
     "country",
     "golds"
    ],
    "solution": "SELECT country,\n       COUNT(DISTINCT discipline || '|' || event || '|' || gender) AS golds\nFROM medals\nWHERE year = 2008 AND medal = 'Gold'\nGROUP BY country\nORDER BY golds DESC, country\nLIMIT 5;",
    "hint": "COUNT(DISTINCT ...) takes one expression in SQLite. Glue the identifying columns together with ||.",
    "followUp": "Why does gender belong in the event key? (Men's and women's 100m are different events.)",
    "ordered": true
   },
   {
    "id": "olympics-4",
    "title": "Multi-medalists",
    "level": "Medium",
    "concepts": [
     "group",
     "having",
     "order"
    ],
    "prompt": "<p>Which athletes won <strong>6 or more</strong> medals across these Games? Return athlete, country and medals. Most first, then athlete A–Z.</p>",
    "columns": [
     "athlete",
     "country",
     "medals"
    ],
    "solution": "SELECT athlete, country, COUNT(*) AS medals\nFROM medals\nGROUP BY athlete, country\nHAVING COUNT(*) >= 6\nORDER BY medals DESC, athlete;",
    "hint": "Group by athlete (and country, since names repeat), filter with HAVING.",
    "followUp": "Two different athletes could share a name. How would you guard against that?",
    "ordered": true
   },
   {
    "id": "olympics-5",
    "title": "Gold share by country",
    "level": "Hard",
    "concepts": [
     "case",
     "group",
     "having"
    ],
    "prompt": "<p>Among countries with at least 300 medal rows in total, which converts the most to gold? Return country, medals, golds and <code>gold_pct</code> (golds ÷ medals × 100, rounded to 1 decimal). Highest gold_pct first.</p>",
    "columns": [
     "country",
     "medals",
     "golds",
     "gold_pct"
    ],
    "solution": "SELECT country,\n       COUNT(*) AS medals,\n       SUM(CASE WHEN medal = 'Gold' THEN 1 ELSE 0 END) AS golds,\n       ROUND(100.0 * SUM(CASE WHEN medal = 'Gold' THEN 1 ELSE 0 END) / COUNT(*), 1) AS gold_pct\nFROM medals\nGROUP BY country\nHAVING COUNT(*) >= 300\nORDER BY gold_pct DESC;",
    "hint": "Multiply by 100.0 (not 100) before dividing so SQLite does decimal, not integer, division.",
    "followUp": "What does 100 * golds / medals return in SQLite if both are integers?",
    "ordered": true
   },
   {
    "id": "olympics-6",
    "title": "Biggest climbers",
    "level": "Hard",
    "concepts": [
     "window",
     "cte",
     "group"
    ],
    "prompt": "<p>Compare each country's medal rows Games-to-Games. For 2008 only, return the 5 countries with the biggest increase vs 2004: country, medals_2004, medals_2008, change. Use LAG over the years. Largest change first.</p>",
    "columns": [
     "country",
     "medals_2004",
     "medals_2008",
     "change"
    ],
    "solution": "WITH per_year AS (\n  SELECT country, year, COUNT(*) AS medals\n  FROM medals\n  GROUP BY country, year\n), with_prev AS (\n  SELECT country, year, medals,\n         LAG(medals) OVER (PARTITION BY country ORDER BY year) AS prev_medals,\n         LAG(year) OVER (PARTITION BY country ORDER BY year) AS prev_year\n  FROM per_year\n)\nSELECT country, prev_medals AS medals_2004, medals AS medals_2008,\n       medals - prev_medals AS change\nFROM with_prev\nWHERE year = 2008 AND prev_year = 2004\nORDER BY change DESC\nLIMIT 5;",
    "hint": "Count per (country, year), then LAG(medals) OVER (PARTITION BY country ORDER BY year). Check the previous year really is 2004.",
    "followUp": "Why check prev_year = 2004? What if a country won nothing in 2004?",
    "ordered": true
   }
  ]
 },
 {
  "id": "movies",
  "name": "IMDb Top 1000",
  "emoji": "🎥",
  "theme": "Entertainment · Film",
  "keywords": "movies films imdb cinema hollywood ratings directors actors box office entertainment",
  "kaggle": "harshitshankhdhar/imdb-dataset-of-top-1000-movies-and-tv-shows",
  "author": "Harshit Shankhdhar",
  "license": "CC0: Public Domain",
  "blurb": "IMDb's top 1,000 movies with rating, Metascore, director, lead actor, votes and box office.",
  "tables": [
   {
    "name": "movies",
    "note": "One row per movie. runtime_min is minutes. gross_usd is US box office in dollars (NULL if unknown). genre can list several, comma-separated."
   }
  ],
  "questions": [
   {
    "id": "movies-1",
    "title": "Nolan's films",
    "level": "Easy",
    "concepts": [
     "where",
     "order"
    ],
    "prompt": "<p>List Christopher Nolan's movies: title, released_year and imdb_rating, highest rating first, then title.</p>",
    "columns": [
     "title",
     "released_year",
     "imdb_rating"
    ],
    "solution": "SELECT title, released_year, imdb_rating\nFROM movies\nWHERE director = 'Christopher Nolan'\nORDER BY imdb_rating DESC, title;",
    "hint": "Filter director with = and a quoted string.",
    "followUp": "How would you find every director with 5+ films in the list?",
    "ordered": true
   },
   {
    "id": "movies-2",
    "title": "Box office kings",
    "level": "Easy",
    "concepts": [
     "order",
     "null"
    ],
    "prompt": "<p>Return the 5 highest-grossing movies: title and gross_usd, highest first. (Movies with unknown gross shouldn't appear.)</p>",
    "columns": [
     "title",
     "gross_usd"
    ],
    "solution": "SELECT title, gross_usd\nFROM movies\nWHERE gross_usd IS NOT NULL\nORDER BY gross_usd DESC\nLIMIT 5;",
    "hint": "Sorting descending already puts NULLs last in SQLite, but filtering them out says what you mean.",
    "followUp": "Where do NULLs sort in ascending order in SQLite? In Postgres?",
    "ordered": true
   },
   {
    "id": "movies-3",
    "title": "Prolific directors",
    "level": "Medium",
    "concepts": [
     "group",
     "having",
     "agg"
    ],
    "prompt": "<p>Directors with <strong>at least 7</strong> movies in the list: return director, movies and average imdb_rating rounded to 2 decimals. Most movies first, then highest average.</p>",
    "columns": [
     "director",
     "movies",
     "avg_rating"
    ],
    "solution": "SELECT director, COUNT(*) AS movies, ROUND(AVG(imdb_rating), 2) AS avg_rating\nFROM movies\nGROUP BY director\nHAVING COUNT(*) >= 7\nORDER BY movies DESC, avg_rating DESC;",
    "hint": "Group by director, HAVING COUNT(*) >= 7.",
    "followUp": "Is a director with 7 films at 8.0 'better' than one with 3 at 8.5?",
    "ordered": true
   },
   {
    "id": "movies-4",
    "title": "Movies by decade",
    "level": "Medium",
    "concepts": [
     "group",
     "case",
     "null"
    ],
    "prompt": "<p>For each release decade (1990, 2000, …) from 1960 on, return the number of movies and how many have a Metascore of 90+. Oldest decade first.</p>",
    "columns": [
     "decade",
     "movies",
     "metascore_90_plus"
    ],
    "solution": "SELECT (released_year / 10) * 10 AS decade,\n       COUNT(*) AS movies,\n       SUM(CASE WHEN meta_score >= 90 THEN 1 ELSE 0 END) AS metascore_90_plus\nFROM movies\nWHERE released_year >= 1960\nGROUP BY decade\nORDER BY decade;",
    "hint": "Integer division makes decades: (released_year / 10) * 10. NULL meta_score fails the >= 90 test, so CASE returns 0.",
    "followUp": "What happens to movies with a NULL released_year here?",
    "ordered": true
   },
   {
    "id": "movies-5",
    "title": "Rated above their decade",
    "level": "Hard",
    "concepts": [
     "window",
     "cte"
    ],
    "prompt": "<p>For 2010s movies (released 2010–2019), return title, imdb_rating and how far above the 2010s average rating they are (<code>above_avg</code>, rounded to 2). Only movies at least 0.6 above. Highest first, then title.</p>",
    "columns": [
     "title",
     "imdb_rating",
     "above_avg"
    ],
    "solution": "WITH tens AS (\n  SELECT title, imdb_rating,\n         imdb_rating - AVG(imdb_rating) OVER () AS diff\n  FROM movies\n  WHERE released_year BETWEEN 2010 AND 2019\n)\nSELECT title, imdb_rating, ROUND(diff, 2) AS above_avg\nFROM tens\nWHERE diff >= 0.6\nORDER BY imdb_rating DESC, title;",
    "hint": "AVG(...) OVER () puts the group average on every row. Compute it in a CTE, filter outside.",
    "followUp": "Why compare to the unrounded diff in the WHERE?",
    "ordered": true
   },
   {
    "id": "movies-6",
    "title": "Lead actor's best film",
    "level": "Hard",
    "concepts": [
     "window",
     "cte",
     "having"
    ],
    "prompt": "<p>For lead actors with at least 8 movies in the list, return each actor's highest-rated film (ties: more votes wins). Return lead_actor, title, imdb_rating. Sort by imdb_rating descending, then lead_actor.</p>",
    "columns": [
     "lead_actor",
     "title",
     "imdb_rating"
    ],
    "solution": "WITH busy AS (\n  SELECT lead_actor FROM movies\n  GROUP BY lead_actor HAVING COUNT(*) >= 8\n), ranked AS (\n  SELECT lead_actor, title, imdb_rating,\n         ROW_NUMBER() OVER (PARTITION BY lead_actor ORDER BY imdb_rating DESC, votes DESC) AS rn\n  FROM movies\n  WHERE lead_actor IN (SELECT lead_actor FROM busy)\n)\nSELECT lead_actor, title, imdb_rating\nFROM ranked\nWHERE rn = 1\nORDER BY imdb_rating DESC, lead_actor;",
    "hint": "One CTE finds actors with 8+ movies. A second ranks their films with ROW_NUMBER partitioned by actor.",
    "followUp": "Could you do this with a correlated subquery instead? Which is easier to read?",
    "ordered": true
   }
  ]
 }
];
