# Sanity Clean Content Studio

Congratulations, you have now installed the Sanity Content Studio, an open-source real-time content editing environment connected to the Sanity backend.

Now you can do the following things:

- [Read “getting started” in the docs](https://www.sanity.io/docs/introduction/getting-started?utm_source=readme)
- [Join the community Slack](https://slack.sanity.io/?utm_source=readme)
- [Extend and build plugins](https://www.sanity.io/docs/content-studio/extending?utm_source=readme)

## How to query the embeddings

```bash
curl --request POST 'https://dlhsngeu.api.sanity.io/vX/embeddings-index/query/production/main-content-index' \
     --header 'Authorization: Bearer API_TOKEN' \
     --header 'Content-Type: application/json' \
     --header 'Accept: application/json' \
     --data '{
       "query": "leveraging",
       "maxResults": 10,
       "filter": {}
     }'
```

## How to create an embedding

```bash
npx @sanity/embeddings-index-cli create \
  --indexName "intent-classification-index" \
  --dataset "production" \
  --filter "_type == 'intent'" \
  --projection "{_id, intentId, name, description, trainingText}"
```

## How to query an embedding

```bash
npx @sanity/embeddings-index-cli get --indexName "intent-classification-index"
```

## How to migrate content

```bash
npx sanity exec migrations/populate-header-navigation.js --with-user-token
```
