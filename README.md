# Grimoire AI - AGENTIC CHATBOT
developer - BHAVISHYA SHARMA

[Video Demonstration of Project](working_demo.mp4)<br>
[Flow Chart of Project](flowchart.svg)

if you need further assistance with project setup or don't understand this documentation, email me at bhavishyasharma675@gmail.com
## Note
Because this project recieved updates from different timelines, i had to keep some irregularities to save time and maintain stability like :<br>
- for vectordb : Chromadb and Qdrant both ae used (should only be Qdrant)
- for embedding : SentenceTransformer and Ollama both are used (should only be Ollama)
- im converting some variables of ui elements (like size, position) to readable form in js itself (at the time of scraping) and color through python function (before indexing)
- im not using a reranker for UI RAG pipeline, but including one would make it scalable to many webpages




## Overview
This is a simple chatbot which has five tools : 1) web_search 2) query_ui 3) search_products 4) get_product 5) get_order:<br>
- web_search : searches web and gets the results in structured string format<br>
- query_ui : searches cached ui elements from vector_db given a short query string
- search_products: searches related products information given a particular category, supplier, price, name or a combination of these
- get_product: gets product details given a product_id
- get_order: get order details given a order_id

and rest is upto the LLM and System Prompt

## Specs
LLM API : groq (very generous people)<br>
Summarizing and Embedding : Locally via Ollama (and SentenceTransformers)<br>
Summarizing Model : ibm/granite4.1:3b |  Embedding Model : all-minilm:l6-v2<br>
Chat API : OpenAI chat completions<br>
Main LLM Model used : GPT-OSS-20B<br>
Web Search API : ddgs-python (again, very generous)<br>
VectorDB : Chromadb & Qdrant

## Local Setup
1. Download Ollama
2. Download Anaconda
3. Download Laragon Database (instead of xampp because it keeps crashing everytime)
   
- 1. Download the models (embedding and summarizing) listed in `specs` 
- 2. check your port number for ollama (im using it like this : ```client = OpenAI(
    base_url="http://localhost:11434/v1",
    api_key="",
)``` )
1. Make your anaconda virtual environment using `environment.yml` file
2. Setup Qdrant on docker (if using windows)
3. Setup MySQL database importing `database.sql` file, use dbname = "online_store" only
4. Get your API key from groq

## Usage
To use the project, you'll have to do some preprocessing (if you want to use the query_ui feature otherwise skip these Phase1 and Phase2) : <br>
## Step 1.
### Phase 1
[for Query UI Tool]
1. Find **scraper.py** in root dir, run it like `python -m python.scraper https://url`
2. It would make data/website_snapshots/your_webpage.json

3. Find **flattenNindex.py**
4. Run it like :  `flattenNindex.py [-h] [--page PAGE] [--desc DESC] [--db DB] [--query QUERY] snapshot_file`<br>
  `--page` is the string html pagename that is shown to user <br>
  `--desc` is the short page description, currently useless, but useful for giving the agent particular webpage context<br>
  `--db` is string db name (optional)<br>
  `--query` is the string for a particular feature (optional)<br>
  `snapshot_file` is the path to the json file we just created<br><br>
  **Remember**
  - **you provide --query only when you want to test what the database retrieves otherwise leave**<br>
  - **Remember that you can provide collection name in this file by line `COLLECTION_NAME = "amazon_customer"`** 
-  **If you provide collection name (default amazon_customer), then change this line: `                        "enum": ["amazon_customer"]` in root/python/agent.py**<br>
  
### Phase 2
[for Search Products Tool]
1. Fill your Database `online_store`
2. Run Qdrant [use defualt ports] in Docker and your SQL Database
3. Find fill_db.py and run it like `python -m python.fill_db full_url`
4. It will Cache Product related details, for Fuzzy name matching.

   
## Step 2.
1. Create a session signing key and set it as `AUTH_SESSION_SECRET` in `.env`:
   `python -c "import secrets; print(secrets.token_urlsafe(32))"`.
   Set `AUTH_COOKIE_SECURE=true` in HTTPS deployments; leave it false for local HTTP development.
2. Create the customer account table in the `online_store` database:
   ```sql
   CREATE TABLE customers (
       customer_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
       name VARCHAR(120) NOT NULL,
       email VARCHAR(254) NOT NULL,
       password_hash CHAR(60) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
       created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
       PRIMARY KEY (customer_id),
       UNIQUE KEY uq_customers_email (email)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
   ```
   `customer_id` is the authenticated customer identity. The current conversation ID is temporary and lives in the signed session. For future chat history, store multiple conversations in a separate table keyed by `conv_id` and owned by `customer_id`.
3. Start the agent server with `uvicorn src.agent:app --host 127.0.0.1 --port 8001`.
   Set `SHOW_ERROR_TRACEBACKS=true` in the server environment to display backend tracebacks in the chat error box; leave it unset in production unless traceback disclosure is intended.
4. In a separate terminal, run the frontend with `cd frontend` and `npm run dev`.
5. Open the Vite URL in your browser and sign up or log in. The frontend proxies API calls to the agent.
6. **remember** : this chatbot doesn't have Long-Term chat history context (i wanted to keep it simple), you can use your own RAG pipeline for that.
   <br> <br>
## Adding Tools
### Phase 1 - Make The Function Implementation
1. Go to tools.py
2. Make your function which logs to the variable `logger` currently it logs to `logs/tools.log` but you can change it by searching `logger.FileHandler` 

### Phase 2 - Add The Tool to the Agent
1. Search `Tool Definitions` in root/python/agent.py, youll see `TOOLS` variable, add your tool definition in Json format following that given structure strictly. **remember:** it is mandatory to give "required" = [_all parameters_], and "strict" = True, otherwise it raises error
2. Now Find `Tool Registry` and in it find the variable `AVAILABLE_TOOLS`, just import the tool and put it there.
  
## Logs
All the logging is done in `logs`<br>
For agent.py related it is `agent.log`<br>
and for php related it is `php_logs.log`<br>
`test.log` is only for testing purposes<br>
`tools.log` is for tool calls

## Problems Left Unanswered
1. in future if we edit our website's let's say landing page, so how can we remove all documents with metadata : {page:"landingpage"} in vectordb and automate it

2. there's one more problem, im using playwright, so i need to give it the url for the webpage to cache it, but many websites shift you to some other login page rather than showing you the exact page, so basically we can't just do something like remove auth in test environment and then cache it, that would be a lot of manual effort...
can we do something like automate it instead of relying too much on trying to auth automatically using playwright