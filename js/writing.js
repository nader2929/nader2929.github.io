// Writing page - Load and render individual markdown file

document.addEventListener('DOMContentLoaded', function() {
    loadWriting();
});

function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

async function loadWriting() {
    const container = document.getElementById('writing-container');
    let postFilename = getQueryParam('post');
    
    if (!postFilename) {
        container.innerHTML = `
            <div class="alert alert-warning" role="alert">
                <h4 class="alert-heading">No post specified</h4>
                <p>Please select a post from the <a href="musings.html">Musings</a> page.</p>
            </div>
        `;
        return;
    }
    
    // Ensure filename doesn't have .md extension already, then add it once
    postFilename = postFilename.replace(/\.md$/, '') + '.md';
    
    try {
        const response = await fetch(`writings/${postFilename}`);
        
        if (!response.ok) {
            throw new Error('Post not found');
        }
        
        const markdown = await response.text();
        const md = window.markdownit();
        const html = md.render(markdown);
        
        // Extract title from first line (without the #)
        const lines = markdown.split('\n');
        let title = '';
        
        for (const line of lines) {
            if (line.trim()) {
                title = line.replace(/^#+\s*/, '').trim();
                break;
            }
        }
        
        // Extract date if present
        const dateMatch = markdown.match(/Date:\s*(.+)$/m);
        const date = dateMatch ? dateMatch[1].trim() : '';
        
        // Update page title
        if (title) {
            document.title = `${title} - Academic Portfolio`;
        }
        
        // Render the content
        container.innerHTML = `
            <article class="writing-article">
                <div class="markdown-content">
                    ${html}
                </div>
                <hr class="border-secondary mt-5 mb-4">
                <div class="text-center">
                    <a href="musings.html" class="btn btn-outline-primary">← Back to Musings</a>
                </div>
            </article>
        `;
        
    } catch (error) {
        console.error('Error loading writing:', error);
        container.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <h4 class="alert-heading">Error loading post</h4>
                <p>Could not load the requested post. Please check the <a href="musings.html">Musings</a> page.</p>
            </div>
        `;
    }
}
