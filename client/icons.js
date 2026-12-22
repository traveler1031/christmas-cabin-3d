const glyphs={
 drawers:'M3 3h18v18H3zM3 12h18M10 7h4M10 16h4',
 library:'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15M5 9l4 1m6 0 4-1',
 anniversary:'M3 5h18v16H3ZM3 9h18M7 3v4m10-4v4M12 18c-8-5-2-8 0-5 2-3 8 0 0 5Z',
 lamp:'M5 13L8 3h8l3 10H5zM12 13v7m-4 1h8m1-8v4',
 floorLamp:'M5 10l3-8h8l3 8H5zM12 10v12m-4 0h8',
 sofa:'M5 12V7q0-3 3-3h8q3 0 3 3v5M6 15h12v-2a2.5 2.5 0 0 1 5 0v4q0 2-3 2H4q-3 0-3-2v-4a2.5 2.5 0 0 1 5 0v2M5 19v2m14-2v2',
 pickup:'M3 9h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6V9m14 1h2a3 3 0 0 1 0 6h-2M7 6 6 3m5 3-1-3m5 3-1-3',
 nook:'M12 21C7 17 2 14 2 8.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 10 3.5c0 5.5-5 8.5-10 12.5Z',
 cat:'M3 10V4l5 3q4-2 8 0l5-3v9a9 8 0 0 1-18 0zM8 12h.5m7 0h.5m-5 3h2l-1 1z',
 snow:'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1',
 expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 restore:'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6',
 guide:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16.5 7.5 14 14l-6.5 2.5L10 10Z',
 home:'m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9',
 share:'M12 15V3M7 8l5-5 5 5M4 13v6q0 2 2 2h12q2 0 2-2v-6',
 close:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',
 play:'M6 3.8Q6 2 8 3l12 8q1 1 0 2L8 21q-2 1-2-1Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',next:'M4 4l12 8-12 8ZM18 4h2v16h-2Z',
 album:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 17l6-6 4 4 3-3 7 6M17.5 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
 letter:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 7l10 7L22 7',
 gift:'M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C10 0 1 1 5 6q2 2 7 2c2-8 11-7 7-2q-2 2-7 2Z',
 tree:'M12 2 6 9h3l-5 5h4l-5 5h18l-5-5h4l-5-5h3ZM12 19v3',
 heart:'M12 21C7 17 2 14 2 8.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 10 3.5c0 5.5-5 8.5-10 12.5Z',
 music:'M9 17V5l12-2v12M9 9l12-2M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Zm12-2a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Z',
 fire:'M13 2q1 6-4 8L8 6C-4 23 21 28 20 14q0-4-7-12ZM12 21q-6-2 .5-8Q18 20 12 21Z',
 save:'M3 4h14l4 4v12H3ZM7 4v6h9V4M7 20v-6h10v6',
 edit:'M4 15 16 3l5 5L9 20l-6 1ZM13 6l5 5',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
 check:'M3 12l6 6L21 6',prevPhoto:'m15 5-7 7 7 7',nextPhoto:'m9 5 7 7-7 7',
 star:'m12 2 3.1 6.3L22 9.4l-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14 2 9.4l6.9-1.1Z'
}
export function icon(k){
 const solid=['play','pause','next'].includes(k)
 return `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="${solid?.6:1.7}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[k]}"/></svg>`
}
