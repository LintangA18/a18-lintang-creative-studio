name: Deploy A18 Lin-Tang Dashboard to GitHub Pages

on:
  push:
    branches:
      - main
      - master
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Prepare static site files
        run: |
          mkdir -p _site
          if [ -f "index.html" ]; then
            cp index.html _site/index.html
          elif [ -f "A18_Lin_Tang_Creative_Studio_Dashboard_&_Instagram_Agent_Skill.html" ]; then
            cp "A18_Lin_Tang_Creative_Studio_Dashboard_&_Instagram_Agent_Skill.html" _site/index.html
          fi
          if [ -f "6070992391398692913.jpg" ]; then
            cp "6070992391398692913.jpg" _site/6070992391398692913.jpg
          fi

      - name: Setup Pages
        uses: actions/configure-pages@v5

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: "_site"

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4