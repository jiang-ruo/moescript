
const sec = (s: number) => s * 1000;
const min = (m: number) => m * sec(60);
const hour = (h: number) => h * min(60);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const sleeps = (s: number) => sleep(sec(s));

const sleepm = (m: number) => sleeps(min(m));


export { sleep, sleeps, sleepm };
export { sec, min, hour };