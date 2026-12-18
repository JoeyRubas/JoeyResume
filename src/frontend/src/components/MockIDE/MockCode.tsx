import React, { useEffect, useState } from 'react';
import './styles.css';

const FULL_CODE = `name: Deploy Frontend to Azure Static Web App

on:
  push:
\tbranches: [ main ]
\tpaths:
\t  - 'src/frontend/**'
  workflow_dispatch:

env:
  NODE_VERSION: '20.x'
  APP_DIR: 'src/frontend'
  DIST_DIR: 'src/frontend/dist'

jobs:
  build-and-deploy:
\truns-on: ubuntu-latest

\tsteps:
\t  - name: Checkout
\t\tuses: actions/checkout@v4
\t\twith:
\t\t  submodules: true
\t\t  lfs: false

\t  - name: Setup Node
\t\tuses: actions/setup-node@v4
\t\twith:
\t\t  node-version: \${{ env.NODE_VERSION }}
\t\t  cache: npm
\t\t  cache-dependency-path: '\${{ env.APP_DIR }}/package-lock.json'

\t  - name: Install deps
\t\trun: npm ci
\t\tworking-directory: \${{ env.APP_DIR }}

\t  - name: Build (Vite)
\t\tenv:
\t\t  NODE_ENV: production
\t\trun: npm run build
\t\tworking-directory: \${{ env.APP_DIR }}

\t  - name: Validate artifact
\t\trun: |
\t\t  test -f "\${{ env.DIST_DIR }}/index.html"
\t\t  grep -q '<script type="module"' "\${{ env.DIST_DIR }}/index.html"

\t  - name: Deploy to Azure Static Web Apps
\t\tuses: Azure/static-web-apps-deploy@v1
\t\twith:
\t\t  azure_static_web_apps_api_token: \${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
\t\t  action: upload
\t\t  app_location: \${{ env.DIST_DIR }}
\t\t  skip_app_build: true`;

const CodeTyper: React.FC<{ isVisible: boolean }> = ({ isVisible }) => {
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    if (charIndex >= FULL_CODE.length) return;
    const step = FULL_CODE[charIndex] === '\n' ? 75 : 14;
    const id = window.setTimeout(() => {
      setCharIndex(i => Math.min(FULL_CODE.length, i + 2));
    }, step);
    return () => window.clearTimeout(id);
  }, [isVisible, charIndex]);

  return (
    <div
      style={{
        fontFamily: 'JetBrains Mono, Fira Code, Consolas, Monaco, monospace',
        fontSize: '13px',
        lineHeight: '1.4',
        color: '#d4d4d4',
        whiteSpace: 'pre-wrap',
        margin: 0,
        padding: '12px',
        minHeight: '200px',
      }}
    >
      {isVisible && (
        <>
          {FULL_CODE.slice(0, charIndex)}
          <span className="ide-typing-cursor" aria-hidden="true" />
        </>
      )}
    </div>
  );
};

export const MockCode: React.FC<{ ideVisible: boolean }> = ({ ideVisible }) => {
  return (
    <div className="mock-ide">
      <div className="mockNav">
        <div className="ide-title-bar">
          <div className="window-controls">
            <span className="control close"></span>
            <span className="control minimize"></span>
            <span className="control maximize"></span>
          </div>
          <div className="file-tabs">
            <div className="tab active">deploy-front-end.yml</div>
            <div className="tab">deploy-api.yml</div>
          </div>
        </div>
      </div>
      <div className="ide-content">
        <div className="mockSidebar">
          <div className="sidebar-header">EXPLORER</div>
          <div className="file-tree">
            <div className="folder expanded">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
              .github
            </div>
            <div className="folder-content">
              <div className="folder expanded">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                </svg>
                workflows
              </div>
              <div className="folder-content">
                <div className="file active">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14,2 14,8 20,8" />
                  </svg>
                  deploy-front-end.yml
                </div>
                <div className="file">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14,2 14,8 20,8" />
                  </svg>
                  deploy-api.yml
                </div>
              </div>
            </div>
            <div className="folder">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
              src
            </div>
            <div className="file">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <polyline points="14,2 14,8 20,8" />
              </svg>
              package.json
            </div>
          </div>
        </div>
        <div className="mockEditor">
          <div className="editor-content">
            <CodeTyper isVisible={ideVisible} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MockCode;
