#!/bin/bash
for i in {1..1440}; do
  echo "Attempt $i at $(date)..."
  if npx vercel deploy --prod --yes; then
    echo "Deploy successful!"
    exit 0
  fi
  sleep 30
done
echo "Deploy failed after 1440 attempts."
exit 1
