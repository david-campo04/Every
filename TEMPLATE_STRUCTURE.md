# A2Z Clone Website - Template Organization (Simplified)

This project has been reorganized with a clean, simplified template structure for better maintainability and development workflow.

## Template Structure

```
templates/
├── home/           # Home page template (simplified to single page)
│   └── index.html  # Main home page (formerly index-4.html)
├── shop/           # Shop page templates
│   ├── shop.html
│   ├── shop-grid.html
│   ├── shop-list.html
│   ├── shop-three-columns.html
│   ├── shop-four-columns.html
│   ├── shop-left-sidebar.html
│   └── shop-right-sidebar.html
├── product/        # Product detail templates
│   ├── product-detail.html
│   ├── product-detail-left-sidebar.html
│   └── product-detail-right-sidebar.html
├── blog/           # Blog templates
│   ├── blog.html
│   ├── blog-detail.html
│   ├── blog-detail-left-sidebar.html
│   ├── blog-detail-right-sidebar.html
│   ├── blog-detail-slider.html
│   ├── blog-detail-video.html
│   ├── blog-detail-audio.html
│   ├── blog-standard-fullwidth.html
│   ├── blog-standard-left-sidebar.html
│   ├── blog-standard-right-sidebar.html
│   ├── blog-three-columns.html
│   ├── blog-four-columns.html
│   ├── blog-grid-left-sidebar.html
│   ├── blog-grid-right-sidebar.html
│   ├── blog-list-left-sidebar.html
│   ├── blog-list-right-sidebar.html
│   ├── blog-masonry-three-columns.html
│   ├── blog-masonry-four-columns.html
│   ├── blog-masonry-left-sidebar.html
│   ├── blog-masonry-right-sidebar.html
│   ├── blog-with-sidebar-1.html
│   └── blog-with-sidebar-2.html
├── account/        # User account templates
│   ├── my-account.html
│   ├── cart.html
│   ├── checkout.html
│   └── compare.html
└── utility/        # Utility pages
    ├── about-us.html
    ├── contact.html
    ├── faq.html
    ├── error-404.html
    └── coming-soon.html
```

## Simplifications Made

### Home Page Simplification
- **Kept only**: `index.html` (formerly `index-4.html`)
- **Removed**: `index-1.html`, `index-2.html`, `index-3.html`, `index-5.html`, `index-6.html`
- **Navigation**: Simplified from dropdown menu to single "Home" link
- **Reason**: Reduces complexity and maintenance overhead

### Navigation Updates
- All templates now have a simplified navigation menu
- Home link points directly to `../templates/home/index.html`
- Removed unnecessary dropdown menus for home pages
- Cleaner, more focused user experience

## Path Updates

All templates have been updated with the correct relative paths:

- **CSS files**: `../../css/` (2 levels up from templates folders)
- **JavaScript files**: `../../js/` (2 levels up from templates folders)
- **Images**: `../../image/` (2 levels up from templates folders)
- **Fonts**: `../../font-awesome/`, `../../google-fonts/`, `../../ionicons/`
- **Internal template links**: `../` (1 level up to reach other template folders within templates/)

## Usage

1. **Main entry point**: The root `index.html` redirects to `templates/home/index.html`
2. **Development**: Edit templates in their respective folders
3. **Navigation**: All internal links have been updated to work with the new structure
4. **Simplified structure**: Only one home page template to maintain

## Benefits

- **Simplified structure**: Reduced from 6 home pages to 1
- **Organized templates**: Templates are grouped by functionality
- **Easy maintenance**: Clear separation of concerns with minimal complexity
- **Scalable**: Easy to add new templates to appropriate folders
- **Developer-friendly**: Clear navigation and file organization
- **Reduced overhead**: Less files to maintain and update

## File Structure

```
├── index.html              # Main entry point (redirects to templates/home/index.html)
├── templates/              # All HTML templates organized by type
│   ├── home/              # Single home page template
│   ├── shop/              # Shop-related templates
│   ├── product/           # Product detail templates
│   ├── blog/              # Blog templates
│   ├── account/           # User account templates
│   └── utility/           # Utility pages
├── css/                    # Stylesheets
├── js/                     # JavaScript files
├── image/                  # Images and assets
├── font-awesome/           # Font Awesome icons
├── google-fonts/           # Google Fonts
├── ionicons/              # Ionicons
└── fonts/                 # Additional fonts
```

## Notes

- All templates maintain their original functionality
- CSS and JavaScript imports have been updated to work from the new locations
- Internal navigation links have been updated to point to the correct template paths
- The structure is simplified and ready for development
- Only essential templates are maintained to reduce complexity
