
export const DIVISION_CONFIG = {
  1: { sections: [], simple: true },
  2: {
    orientation: 'vertical',
    sections: [
      { id: 'left', label: 'Kreisā platums (mm)', editable: true, dimType: 'width', min: 300, max: 1500 },
      { id: 'right', label: 'Labā platums (mm)', editable: false, dimType: 'width', min: 300, max: 1500 },
    ],
    primary: 'left',
    totalDim: 'width',
  },
  3: {
    orientation: 'horizontal',
    sections: [
      { id: 'top', label: 'Augšējā augstums (mm)', editable: true, dimType: 'height', min: 300, max: 1500 },
      { id: 'bottom', label: 'Apakšējā augstums (mm)', editable: false, dimType: 'height', min: 300, max: 1500 },
    ],
    primary: 'top',
    totalDim: 'height',
  },
  4: {
    orientation: 'cross',
    sections: [
      { id: 'leftWidth', label: 'Kreisā platums (mm)', editable: true, dimType: 'width' },
      { id: 'rightWidth', label: 'Labā platums (mm)', editable: false, dimType: 'width' },
      { id: 'bottomHeight', label: 'Apakšējā augstums (mm)', editable: true, dimType: 'height' },
      { id: 'topHeight', label: 'Augšējā augstums (mm)', editable: false, dimType: 'height' },
    ],
    primary: ['leftWidth', 'bottomHeight'],
    totalDim: { width: 'width', height: 'height' },
  },
  5: {
    orientation: 'L-shape',
    sections: [
        { id: 'mainWidth', label: 'Pamatnes platums (mm)', editable: true, dimType: 'width' },
        { id: 'rightWingHeight', label: 'Labās daļas augstums (mm)', editable: true, dimType: 'height' },
        { id: 'leftWingHeight', label: 'Kreisās daļas augstums (mm)', editable: false, dimType: 'height' },
    ],
    primary: ['mainWidth', 'rightWingHeight'],
    totalDim: { width: 'width', height: 'height' },
    },
  6: {
    orientation: 'horizontal-triple',
    sections: [
        { id: 'top', label: 'Augšējais augstums (mm)', editable: true, dimType: 'height' },
        { id: 'middle', label: 'Vidējais augstums (mm)', editable: true, dimType: 'height' },
        { id: 'bottom', label: 'Apakšējais augstums (mm)', editable: false, dimType: 'height' },
    ],
    primary: ['top', 'middle'],
    totalDim: 'height',
    },
  7: {
    orientation: 'grid',
    sections: [
        { id: 'col1Width', label: '1. kolonnas platums (mm)', editable: true, dimType: 'width' },
        { id: 'col2Width', label: '2. kolonnas platums (mm)', editable: false, dimType: 'width' },
        { id: 'row1Height', label: '1. rindas augstums (mm)', editable: true, dimType: 'height' },
        { id: 'row2Height', label: '2. rindas augstums (mm)', editable: false, dimType: 'height' },
    ],
    primary: ['col1Width', 'row1Height'],
    totalDim: { width: 'width', height: 'height' },
    }
};
