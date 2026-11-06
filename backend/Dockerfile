FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements/base.txt requirements/prod.txt ./requirements/
RUN pip install --no-cache-dir -r requirements/prod.txt

RUN groupadd --system app && useradd --system --gid app --no-create-home --home-dir /app app \
    && mkdir -p /data /app/staticfiles /app/media \
    && chown -R app:app /data /app/staticfiles /app/media

COPY --chown=app:app . .

EXPOSE 8000

USER app

CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py collectstatic --noinput && exec gunicorn config.wsgi:application --bind 0.0.0.0:8000"]
