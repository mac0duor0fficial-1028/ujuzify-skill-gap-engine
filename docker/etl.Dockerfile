FROM python:3.12-slim-bookworm

WORKDIR /app

COPY requirements/etl.txt /app/requirements/etl.txt
RUN pip install --no-cache-dir -r /app/requirements/etl.txt
RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('all-MiniLM-L6-v2')"

COPY . /app

CMD ["python", "-m", "features.job_ingestion.ingestion_service"]
