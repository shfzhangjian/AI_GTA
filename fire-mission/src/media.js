// Pages serves the checked-in public directory. Vite and the offline launcher serve its contents at the root.
export const mediaRoot = import.meta.env.MODE === 'pages' ? './public/' : './'
