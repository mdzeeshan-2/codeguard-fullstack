export const CODEGUARD_WORKFLOW_YAML = `name: CodeGuard PR Review

on:
  pull_request:
    types: [opened, synchronize, reopened]

permissions:
  contents: read
  pull-requests: write
  statuses: write

jobs:
  codeguard-scan:
    name: CodeGuard AI Review
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run CodeGuard scan
        id: scan
        env:
          CODEGUARD_API_URL: \${{ secrets.CODEGUARD_API_URL }}
          CODEGUARD_API_KEY: \${{ secrets.CODEGUARD_API_KEY }}
        run: |
          CHANGED_FILES=$(git diff --name-only origin/\${{ github.base_ref }}...HEAD | tr '\\n' ' ')
          echo "Scanning changed files: $CHANGED_FILES"
          npx codeguard-cli scan \\
            --files "$CHANGED_FILES" \\
            --pr \${{ github.event.pull_request.number }} \\
            --repo \${{ github.repository }} \\
            --output review-report.json

      - name: Post review comment
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const report = JSON.parse(fs.readFileSync('review-report.json', 'utf8'));
            const body = [
              '## CodeGuard AI Review',
              '',
              \`**Score:** \${report.score}/100 (\${report.grade})\`,
              \`**Merge Readiness:** \${report.mergeReadiness}%\`,
              '',
              report.summary,
              '',
              '---',
              '*Powered by [CodeGuard](https://github.com/your-org/codeguard)*',
            ].join('\\n');
            await github.rest.issues.createComment({
              owner: context.repo.owner,
              repo: context.repo.repo,
              issue_number: context.issue.number,
              body,
            });

      - name: Update PR status
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const report = JSON.parse(fs.readFileSync('review-report.json', 'utf8'));
            const state = report.score >= 70 ? 'success' : 'failure';
            await github.rest.repos.createCommitStatus({
              owner: context.repo.owner,
              repo: context.repo.repo,
              sha: context.payload.pull_request.head.sha,
              state,
              target_url: \`\${process.env.GITHUB_SERVER_URL}/\${context.repo.owner}/\${context.repo.repo}/pull/\${context.issue.number}\`,
              description: \`CodeGuard: \${report.score}/100 (\${report.grade})\`,
              context: 'CodeGuard / AI Review',
            });
`;

export const ARCHITECTURE = {
  label: 'Production Architecture (Implementation available on GitHub)',
  flow: [
    { id: 'webhook', icon: '🔗', title: 'GitHub Webhook', description: 'Receives push & PR events' },
    { id: 'gateway', icon: '🌐', title: 'API Gateway', description: 'Rate limiting & auth' },
    { id: 'orchestrator', icon: '⚙️', title: 'Review Orchestrator', description: 'Coordinates review pipeline' },
    { id: 'analyzer', icon: '🔍', title: 'Code Analyzer', description: 'AST parsing & lint rules' },
    { id: 'scanner', icon: '🛡️', title: 'Security Scanner', description: 'CVE & OWASP detection' },
    { id: 'differ', icon: '📊', title: 'PR Differ', description: 'Diff extraction & context' },
    { id: 'ai', icon: '🤖', title: 'AI Engine (Claude)', description: 'LLM-powered review' },
    { id: 'db', icon: '🗄️', title: 'Results DB', description: 'PostgreSQL persistence' },
    { id: 'notify', icon: '📬', title: 'Notification Service', description: 'Slack, email, GitHub' },
  ],
  badges: [
    'Docker',
    'Kubernetes',
    'GitHub Actions',
    'Prometheus',
    'Grafana',
    'Redis',
    'PostgreSQL',
    'Terraform',
  ],
};
