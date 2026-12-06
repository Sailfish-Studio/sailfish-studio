const getEventXY = (e: MouseEvent | TouchEvent): {x: number; y: number} => {
    if ('touches' in e && e.touches[0]) {
        return {x: e.touches[0].clientX, y: e.touches[0].clientY};
    } else if ('changedTouches' in e && e.changedTouches[0]) {
        return {x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY};
    }
    return {x: (e as MouseEvent).clientX, y: (e as MouseEvent).clientY};
};

export {
    getEventXY
};
