# db_connection.py
import os
from pathlib import Path
import pymysql
from pymysql import Error
from qdrant_client import QdrantClient
from qdrant_client.models import PayloadSchemaType
import openai
import numpy as np
from dotenv import load_dotenv
import certifi

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

QDRANT_TIMEOUT_SECONDS = 60


def create_connection():
    """
    Establishes a connection to the 'online_store' MariaDB database using PyMySQL.
    Returns the connection object if successful, else None.
    """
    connection = None
    try:
        connection = pymysql.connect(
            host=os.environ["DB_HOST"],
            port=int(os.environ.get("DB_PORT", 3306)),
            user=os.environ["DB_USER"],
            password=os.environ["DB_PASSWORD"],
            database=os.environ["DB_NAME"],
            cursorclass=pymysql.cursors.DictCursor,
            autocommit=False,
            ssl_ca=certifi.where(),
            ssl_verify_cert=True,
            ssl_verify_identity=True,
        )
        if connection.open:
            print("✅ Connected successfully to MariaDB 'online_store' using PyMySQL.")
            return connection

    except Error as e:
        print(f"❌ PyMySQL connection error: {e}")
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
    finally:
        if connection and not connection.open:
            print("⚠️ Connection could not be established.")

    return None


def create_qdrant_connection():
    """
    Creates a Qdrant client using the configured cloud URL and API key.
    """
    if QdrantClient is None:
        print("Qdrant client is not installed. Install qdrant-client.")
        return None

    try:
        qdrant_url = os.environ["QDRANT_BASE_URL"]
        qdrant_api_key = os.environ["QDRANT_API_KEY"]

        if not qdrant_url or not qdrant_api_key:
            raise ValueError(
                "QDRANT_BASE_URL and QDRANT_API_KEY must both be configured"
            )

        client = QdrantClient(
            url=qdrant_url,
            api_key=qdrant_api_key,
            timeout=QDRANT_TIMEOUT_SECONDS,
        )
        print("Qdrant cloud client configured.")
        return client

    except Exception as e:
        print(f"Qdrant connection error: {e}")
        return None


def ensure_view_payload_index(qdrant_connection, collection_name: str):
    """Create the keyword payload index required by UI view filters."""
    return qdrant_connection.create_payload_index(
        collection_name=collection_name,
        field_name="view",
        field_schema=PayloadSchemaType.KEYWORD,
        wait=True,
        timeout=QDRANT_TIMEOUT_SECONDS,
    )


NIM_API_KEY = os.environ["NIM_API_KEY"]
NIM_BASE_URL = os.environ["NIM_BASE_URL"]
EMB_MODEL = "nvidia/nemotron-3.5-embed-1b"

emb_client = openai.OpenAI(
    base_url=NIM_BASE_URL,
    api_key=NIM_API_KEY
)


def get_embeddings(docs: list[str], input_type="passage"):
    batch_size = 256
    embeddings = []

    for start in range(0, len(docs), batch_size):
        response = emb_client.embeddings.create(
            model=EMB_MODEL,
            input=docs[start:start + batch_size],
            extra_body={
                "input_type": input_type,
                "truncate": "END"
            }
        )

        embeddings.extend(
            item.embedding
            for item in sorted(response.data, key=lambda x: x.index)
        )

    return np.asarray(embeddings, dtype=np.float32)
