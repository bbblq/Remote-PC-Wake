FROM python:3.12-alpine

WORKDIR /app

COPY server.py .
COPY static ./static

ENV PYTHONUNBUFFERED=1

CMD ["python", "/app/server.py"]
