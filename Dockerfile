FROM python:3.13-slim
WORKDIR /srv
COPY app ./app
COPY demo_v6/data.json ./demo_v6/data.json
ENV HOST=0.0.0.0 PORT=8000 PYTHONUNBUFFERED=1
CMD ["python3", "app/server.py"]
