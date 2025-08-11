// GitHub repository info - UPDATE THESE VALUES
        const GITHUB_USERNAME = '0utb0und3r';
        const GITHUB_REPO = 'reekon';
        
        // Fallback to localStorage if GitHub API fails
        let fallbackCount = parseInt(localStorage.getItem('reekonDownloads') || '0');

        // Update download count from GitHub API
        async function updateDownloadCount() {
            try {
                const response = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/releases`);
                
                if (!response.ok) {
                    throw new Error(`GitHub API returned ${response.status}`);
                }
                
                const releases = await response.json();
                
                // Sum up download counts from all assets across all releases
                const totalDownloads = releases.reduce((total, release) => {
                    return total + release.assets.reduce((sum, asset) => sum + asset.download_count, 0);
                }, 0);
                
                document.getElementById('downloadCount').textContent = totalDownloads.toLocaleString();
                return totalDownloads;
                
            } catch (error) {
                console.warn('Failed to fetch GitHub download stats:', error);
                // Fallback to localStorage counter
                document.getElementById('downloadCount').textContent = fallbackCount.toLocaleString();
                return fallbackCount;
            }
        }

        // Handle download button clicks
        async function downloadFile(filename, type) {
            // Show download message
            let message = '';
            if (type === 'vsix') {
                message = `Downloading ${filename}...\n\nNote: In a real implementation, this would download your actual VSIX file.`;
            } else if (type === 'chrome') {
                message = `Downloading ${filename}...\n\nNote: In a real implementation, this would download your Chrome extension ZIP.`;
            } else if (type === 'firefox') {
                message = `Downloading ${filename}...\n\nNote: In a real implementation, this would download your Firefox XPI file.`;
            }
            
            alert(message);
            
            // For demo: increment fallback counter
            fallbackCount++;
            localStorage.setItem('reekonDownloads', fallbackCount.toString());
            
            // Try to refresh count from GitHub (will show real count if available, fallback if not)
            await updateDownloadCount();
            
            // In real implementation, trigger actual download:
            // window.location.href = `/downloads/${filename}`;
            // or
            // window.location.href = `https://github.com/${GITHUB_USERNAME}/${GITHUB_REPO}/releases/download/v1.0.0/${filename}`;
        }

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

        // Initialize page
        document.addEventListener('DOMContentLoaded', function() {
            // Update last updated time
            document.getElementById('lastUpdated').textContent = new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            // Load download count (GitHub API or fallback)
            updateDownloadCount();

            // Add interactive animations
            document.querySelectorAll('.download-card').forEach(card => {
                card.addEventListener('mouseenter', function() {
                    this.style.transform = 'translateY(-8px) scale(1.02)';
                });
                
                card.addEventListener('mouseleave', function() {
                    this.style.transform = 'translateY(0) scale(1)';
                });
            });
        });

        // Refresh download count every 5 minutes
        setInterval(updateDownloadCount, 5 * 60 * 1000);