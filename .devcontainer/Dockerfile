FROM node:24-bookworm-slim

ARG TOFU_VERSION=1.13.10

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl git gnupg jq less dnsutils python3 unzip \
    && curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg -o /usr/share/keyrings/githubcli.gpg \
    && echo "deb [signed-by=/usr/share/keyrings/githubcli.gpg] https://cli.github.com/packages stable main" > /etc/apt/sources.list.d/github-cli.list \
    && apt-get update && apt-get install -y --no-install-recommends gh \
    && rm -rf /var/lib/apt/lists/*

RUN arch="$(dpkg --print-architecture)" \
    && curl -fsSL -o /tmp/tofu.zip "https://github.com/opentofu/opentofu/releases/download/v${TOFU_VERSION}/tofu_${TOFU_VERSION}_linux_${arch}.zip" \
    && unzip -q /tmp/tofu.zip tofu -d /usr/local/bin \
    && rm /tmp/tofu.zip

RUN corepack enable && npm install -g @anthropic-ai/claude-code

# System libraries for the headless Chromium used by `pnpm check:layout` (site/).
# Nimbus Sans: free Helvetica clone, so screenshots and generated images look like the site on Apple devices.
RUN npx -y playwright@1.65.1 install-deps chromium \
    && apt-get install -y --no-install-recommends fonts-urw-base35 \
    && rm -rf /var/lib/apt/lists/*

# Pre-create volume targets so Docker initialises the named volumes owned by node.
RUN mkdir -p /home/node/.claude /home/node/.secrets \
    && chown node:node /home/node/.claude /home/node/.secrets \
    && chmod 700 /home/node/.secrets \
    && echo '[ -f ~/.secrets/env ] && . ~/.secrets/env' >> /home/node/.bashrc \
    && chown node:node /home/node/.bashrc

USER node
