$(document).ready(function() {
    function updateThemeText(theme) {
        const themeText = theme === 'dark' ? '🌞 Light Mode' : '🌙 Dark Mode';
        $('#themeToggle .theme-text').text(themeText);
    }

    const savedTheme = localStorage.getItem('theme') || 'light';
    $('html').attr('data-theme', savedTheme);
    updateThemeText(savedTheme);


    $('#themeToggle').on('click', function() {
        const currentTheme = $('html').attr('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        $('html').attr('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeText(newTheme);
    });
});