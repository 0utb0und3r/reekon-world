// ===== CONFIG =====
const GITHUB_USERNAME = '0utb0und3r';   
const GITHUB_REPO = 'reekon-world';      

// ===== Helper: Smooth number animation =====
function animateCount(element, start, end, duration) {
    let startTime = null;
    function step(currentTime) {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        element.textContent = Math.floor(progress * (end - start) + start).toLocaleString();
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// ===== Fetch GitHub download count =====
async function updateDownloadCount() {
    const downloadElement = document.getElementById('downloadCount');
    if (!downloadElement) {
        console.warn('⚠ #downloadCount element not found.');
        return 0;
    }

    try {
        const response = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/releases`);
        if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);

        const releases = await response.json();

        const totalDownloads = releases.reduce((total, release) => {
            return total + release.assets.reduce((sum, asset) => sum + asset.download_count, 0);
        }, 0);

        const currentCount = parseInt(downloadElement.textContent.replace(/,/g, '') || '0');
        animateCount(downloadElement, currentCount, totalDownloads, 500);

        return totalDownloads;

    } catch (error) {
        console.error('Failed to fetch GitHub download stats:', error);
        downloadElement.textContent = 'N/A';
        return 0;
    }
}

// ===== Handle file download with type =====
function downloadFile(filename, type) {
    let message = '';
    if (type === 'vsix') {
        message = `Downloading ${filename} (VS Code extension)...`;
    } else if (type === 'chrome') {
        message = `Downloading ${filename} (Chrome extension)...`;
    } else if (type === 'firefox') {
        message = `Downloading ${filename} (Firefox add-on)...`;
    } else {
        message = `Downloading ${filename}...`;
    }

    console.log(message); // You can replace this with a toast/notification if you want

    // Trigger actual download from GitHub Releases
    window.location.href = `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/releases/latest/download/${filename}`;
}

// ===== Show changelog =====
function showChangelog() {
    alert(`Reekon Extensions Changelog

v1.0.0 (August 11, 2025)
• Initial release
• Core functionality implemented
• VS Code and browser support
• Cross-platform compatibility

v0.9.0 (Beta)
• Beta testing phase
• Bug fixes and improvements
• Performance optimizations`);
}

// ===== Page Init =====
document.addEventListener('DOMContentLoaded', function() {
    // Update last updated date
    const lastUpdatedEl = document.getElementById('lastUpdated');
    if (lastUpdatedEl) {
        lastUpdatedEl.textContent = new Date().toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    }

    // Load initial count
    updateDownloadCount();

    // Add animations to download cards
    document.querySelectorAll('.download-card').forEach(card => {
        card.addEventListener('mouseenter', () => card.style.transform = 'translateY(-8px) scale(1.02)');
        card.addEventListener('mouseleave', () => card.style.transform = 'translateY(0) scale(1)');
    });
});

// ===== Auto-refresh count every 5 min =====
setInterval(updateDownloadCount, 5 * 60 * 1000);

