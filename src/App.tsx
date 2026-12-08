import React, { useState } from 'react';

type BlockType = 'hero' | 'text' | 'card' | 'button';

interface SiteBlock {
  id: string;
  type: BlockType;
  heading: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
}

export default function App() {
  const [githubUser, setGithubUser] = useState('mygithubusername');
  const [repoName, setRepoName] = useState('UrWeb');
  const [siteName, setSiteName] = useState('Sitename');
  const [githubToken, setGithubToken] = useState('');
  const [status, setStatus] = useState('');

  const [blocks, setBlocks] = useState<SiteBlock[]>([
    {
      id: '1',
      type: 'hero',
      heading: 'Welcome to My New Website',
      body: 'Built in seconds with UrWeb and hosted free on GitHub Pages.',
      ctaText: 'Get Started',
      ctaUrl: '#about',
    },
    {
      id: '2',
      type: 'card',
      heading: 'Fast & Lightweight',
      body: 'Clean HTML & CSS generated straight from your browser.',
    },
  ]);

  const sanitizedSiteName = siteName.replace(/[^a-zA-Z0-9-_]/g, '') || 'Sitename';
  const liveUrl = `https://${githubUser}.github.io/${repoName}/Webs/${sanitizedSiteName}`;

  const addBlock = (type: BlockType) => {
    const newBlock: SiteBlock = {
      id: Date.now().toString(),
      type,
      heading: type === 'button' ? 'Action Section' : 'New Section Heading',
      body: 'Click in the editor on the left to customize this text.',
      ctaText: 'Click Here',
      ctaUrl: '#',
    };
    setBlocks([...blocks, newBlock]);
  };

  const updateBlock = (id: string, field: keyof SiteBlock, value: string) => {
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, [field]: value } : b)));
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id));
  };

  const generateHTML = () => {
    const renderedBlocks = blocks
      .map((b) => {
        if (b.type === 'hero') {
          return `<header style="background:linear-gradient(135deg,#ff6b2b,#ff9a62);color:#fff;padding:4rem 2rem;text-align:center;border-radius:16px;margin-bottom:2rem;">
            <h1 style="font-size:2.5rem;margin-bottom:1rem;">${b.heading}</h1>
            <p style="font-size:1.15rem;max-width:600px;margin:0 auto 1.5rem;">${b.body}</p>
            ${b.ctaText ? `<a href="${b.ctaUrl || '#'}" style="background:#fff;color:#ff6b2b;padding:0.75rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:bold;">${b.ctaText}</a>` : ''}
          </header>`;
        }
        if (b.type === 'card') {
          return `<section style="background:#fff3ea;border:2px solid #ffdab9;padding:2rem;border-radius:12px;margin-bottom:1.5rem;">
            <h2 style="color:#ff6b2b;margin-bottom:0.5rem;">${b.heading}</h2>
            <p style="color:#2d1e17;line-height:1.6;">${b.body}</p>
          </section>`;
        }
        if (b.type === 'button') {
          return `<div style="text-align:center;margin:2rem 0;">
            <a href="${b.ctaUrl || '#'}" style="background:#ff6b2b;color:#fff;padding:0.85rem 2rem;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">${b.ctaText || b.heading}</a>
          </div>`;
        }
        return `<section style="padding:1rem 0;margin-bottom:1.5rem;">
          <h2 style="color:#2d1e17;margin-bottom:0.5rem;">${b.heading}</h2>
          <p style="color:#5c4336;line-height:1.6;">${b.body}</p>
        </section>`;
      })
      .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${sanitizedSiteName} — Built with UrWeb</title>
</head>
<body style="font-family:system-ui,sans-serif;max-width:900px;margin:0 auto;padding:2rem;background:#ffffff;color:#2d1e17;">
  ${renderedBlocks}
  <footer style="margin-top:4rem;text-align:center;font-size:0.85rem;color:#7a5c4d;border-top:1px solid #ffdab9;padding-top:1rem;">
    Powered by <strong>UrWeb</strong>
  </footer>
</body>
</html>`;
  };

  const downloadHTML = () => {
    const blob = new Blob([generateHTML()], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'index.html';
    link.click();
  };

  const publishToGitHub = async () => {
    if (!githubToken) {
      setStatus('Please enter a GitHub Personal Access Token (with repo scope) to publish directly.');
      return;
    }

    setStatus('Publishing to GitHub...');
    const filePath = `public/Webs/${sanitizedSiteName}/index.html`;
    const apiUrl = `https://github.com{githubUser}/${repoName}/contents/${filePath}`;
    const encodedContent = btoa(unescape(encodeURIComponent(generateHTML())));

    try {
      let sha: string | undefined;
      const checkRes = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${githubToken}` },
      });
      if (checkRes.ok) {
        const existing = await checkRes.json();
        sha = existing.sha;
      }

      const uploadRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${githubToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: `Deploy UrWeb site: ${sanitizedSiteName}`,
          content: encodedContent,
          ...(sha ? { sha } : {}),
        }),
      });

      if (uploadRes.ok) {
        setStatus(`Published! GitHub Actions is deploying your site to: ${liveUrl}`);
      } else {
        const err = await uploadRes.json();
        setStatus(`Error: ${err.message}`);
      }
    } catch (error) {
      setStatus('Network error while connecting to GitHub API.');
    }
  };

  return (
    <div>
      <nav className="navbar">
        <div className="brand">
          <span className="logo-badge">UrWeb</span>
          <strong>Website Builder</strong>
        </div>
        <div className="domain-badge">🌐 Connect a Custom Domain — COMING SOON</div>
      </nav>

      <main className="workspace">
        <aside className="panel">
          <h2>1. Site &amp; GitHub Settings</h2>
          <div className="field">
            <label>GitHub Username</label>
            <input value={githubUser} onChange={(e) => setGithubUser(e.target.value)} />
          </div>
          <div className="field">
            <label>Site Name (Folder)</label>
            <input value={siteName} onChange={(e) => setSiteName(e.target.value)} />
          </div>
          <div className="url-preview">
            <strong>Target URL:</strong>
            <br />
            {liveUrl}
          </div>

          <h2>2. Add Page Blocks</h2>
          <div className="btn-group">
            <button className="btn btn-secondary" onClick={() => addBlock('hero')}>
              + Hero
            </button>
            <button className="btn btn-secondary" onClick={() => addBlock('text')}>
              + Text
            </button>
            <button className="btn btn-secondary" onClick={() => addBlock('card')}>
              + Card
            </button>
            <button className="btn btn-secondary" onClick={() => addBlock('button')}>
              + Button
            </button>
          </div>

          <h2>3. Customize Blocks</h2>
          {blocks.map((block, index) => (
            <div className="block-item" key={block.id}>
              <div className="block-header">
                <span>
                  #{index + 1} {block.type.toUpperCase()}
                </span>
                <button className="btn-remove" onClick={() => removeBlock(block.id)}>
                  ✕
                </button>
              </div>
              <div className="field">
                <input
                  placeholder="Heading"
                  value={block.heading}
                  onChange={(e) => updateBlock(block.id, 'heading', e.target.value)}
                />
              </div>
              {block.type !== 'button' && (
                <div className="field">
                  <textarea
                    rows={2}
                    placeholder="Body text"
                    value={block.body}
                    onChange={(e) => updateBlock(block.id, 'body', e.target.value)}
                  />
                </div>
              )}
              {(block.type === 'hero' || block.type === 'button') && (
                <div className="field">
                  <input
                    placeholder="Button Label"
                    value={block.ctaText || ''}
                    onChange={(e) => updateBlock(block.id, 'ctaText', e.target.value)}
                  />
                </div>
              )}
            </div>
          ))}

          <h2>4. Publish Site</h2>
          <div className="field">
            <label>GitHub Token (for 1-Click Publish)</label>
            <input
              type="password"
              placeholder="ghp_xxxxxxxxxxxx"
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={publishToGitHub}>
            Publish to GitHub Pages
          </button>
          <div style={{ marginTop: '0.5rem' }}>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={downloadHTML}>
              Download index.html Manually
            </button>
          </div>
          {status && <div className="status-msg">{status}</div>}
        </aside>

        <section className="panel">
          <h2>Live Website Preview — /Webs/{sanitizedSiteName}</h2>
          <iframe className="preview-frame" title="Live Preview" srcDoc={generateHTML()} />
        </section>
      </main>
    </div>
  );
}
