// Musings page - Load and list markdown files

document.addEventListener('DOMContentLoaded', function() {
    loadWritings();
});

async function loadWritings() {
    const writingsList = document.getElementById('writings-list');
    const writings = [];
    
    try {
        // Fetch the list of writing files
        const response = await fetch('writings/');
        
        if (!response.ok) {
            // If direct fetch doesn't work, load from a hardcoded list
            return;
        }
        
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const links = doc.querySelectorAll('a[href$=".md"]');
        
        var files = Array.from(links).map(link => link.getAttribute('href'));
        files = Array.from(files).map(file => file.replace('writings/', ''));
        
        for (const file of files) {
            const writing = await loadWritingData(`writings/${file}`);
            if (writing) {
                writings.push(writing);
            }
        }
        
        // Sort writings by date in descending order (newest first)
        writings.sort((a, b) => {
            if (!a.dateObj || !b.dateObj) {
                return 0;
            }
            return b.dateObj - a.dateObj;
        });
        
        const listItem = document.createElement('div');
        listItem.className = 'col-12';

        if (writings.length > 0) {
            // Render sorted writings
            writings.forEach(writing => {
                const writingItem = document.createElement('div');
                writingItem.className = 'writing-list-item';
                writingItem.innerHTML = `
                        <h5 class="writing-title">
                            <a href="writing.html?post=${writing.filename}" class="text-decoration-none">
                                ${writing.title}
                            </a>
                        </h5>
                        ${writing.date ? `<p class="writing-date">${writing.date}</p>` : ''}
                `;
                listItem.appendChild(writingItem);
            });
        }
        else {
            listItem.innerHTML = `
                <div class="writing-list-item">
                    <p class="writing-title">
                        I have not written and reviewed any of my musings enough to add them here yet. Who knows, maybe the next time you check this page that will have changed.
                    </h5>
                </div>
            `;
        }
        
        writingsList.appendChild(listItem);
        
    } catch (error) {
        console.warn('Could not auto-load writings from directory:', error);
    }
}

async function loadWritingData(filepath) {
    try {
        const response = await fetch(filepath);
        if (!response.ok) throw new Error('File not found');
        
        const markdown = await response.text();
        
        // Extract title from first line (without the #)
        const lines = markdown.split('\n');
        let title = '';
        
        for (const line of lines) {
            if (line.trim()) {
                // Remove leading # and trim
                title = line.replace(/^#+\s*/, '').trim();
                break;
            }
        }
        
        if (!title) {
            title = filepath.split('/').pop().replace('.md', '');
        }
        
        // Extract date if present
        const dateMatch = markdown.match(/### Date:\s*(.+)$/m);
        const dateString = dateMatch ? dateMatch[1].trim() : '';
        
        // Parse date string to Date object
        let dateObj = null;
        if (dateString) {
            dateObj = new Date(dateString);
        }
        
        const filename = filepath.split('/').pop().replace('.md', '');
        
        return {
            title,
            date: dateString,
            dateObj,
            filename
        };
    } catch (error) {
        console.warn(`Could not load writing from ${filepath}:`, error);
        return null;
    }
}
