/* =====================================================
   projects.js  -  the ONLY file you edit to add work.
   The three pages (ai-video, ui-ux, websites) read from here.

   AI video fields:  title, tag, cover (picture),
        and ONE of:  video:'assets/video/file.mp4'   (plays on your site)
                     youtube:'VIDEO_ID'              (plays from YouTube, saves Netlify credits)
                     url:'https://...'               (opens a link in a new tab)
        With none of these, the card just shows the picture.
   UI/UX and website fields:  title, tag, cover,
        images:[ ...pictures that open when tapped ],
        url:'https://...'  (optional, adds a "Visit live site" button)
   Put a comma between projects. Keep file names lowercase, no spaces.
   ===================================================== */
window.PROJECTS={

  ai:[
    {title:'Shawarma Kitchen ads', tag:'AI video ad',      cover:'assets/video/thumb-4.jpg', video:'assets/video/hero-web.mp4'},
    {title:'Biblical series',      tag:'AI film series',   cover:'assets/video/thumb-1.jpg'},
    {title:'AI movie series',      tag:'AI film series',   cover:'assets/video/thumb-2.jpg'},
    {title:'Christmas music video',tag:'AI music video',   cover:'assets/video/thumb-3.jpg'}
  ],

  ui:[
    {title:'BeautyBound', tag:'Mobile app UI/UX', cover:'assets/interface/screen-2.png',
     images:['assets/interface/screen-1.png','assets/interface/screen-2.png','assets/interface/screen-3.png','assets/work/ui-detail.jpg']}
  ],

  web:[
    {title:'FoodeiBlog', tag:'Blog website', cover:'assets/work/web-overview.jpg',
     images:['assets/work/web-overview.jpg','assets/work/web-featured.jpg','assets/work/web-grid.jpg']}
  ]

};
