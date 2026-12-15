FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY korun ./korun
USER 65534:65534
EXPOSE 8000
CMD ["python", "-m", "uvicorn", "korun.main:app", "--host", "0.0.0.0", "--no-access-log", "--no-proxy-headers"]
