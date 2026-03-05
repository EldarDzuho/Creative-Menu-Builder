export type Language = 'en' | 'bs';

export const translations = {
  // === TopBar ===
  file: { en: 'File', bs: 'Datoteka' },
  newProject: { en: 'New project', bs: 'Novi projekat' },
  importJson: { en: 'Import JSON', bs: 'Uvezi JSON' },
  exportJson: { en: 'Export JSON', bs: 'Izvezi JSON' },
  savedAutomatically: { en: 'Saved automatically', bs: 'Automatski sačuvano' },
  undoTooltip: { en: 'Undo (Ctrl+Z)', bs: 'Poništi (Ctrl+Z)' },
  redoTooltip: { en: 'Redo (Ctrl+Shift+Z)', bs: 'Ponovi (Ctrl+Shift+Z)' },
  projectName: { en: 'Project name', bs: 'Naziv projekta' },
  zoomOut: { en: 'Zoom out', bs: 'Umanji' },
  zoomIn: { en: 'Zoom in', bs: 'Uvećaj' },
  toggleProperties: { en: 'Toggle properties panel', bs: 'Prikaži/sakrij panel svojstava' },
  previewPresentation: { en: 'Preview presentation', bs: 'Pregled prezentacije' },
  preview: { en: 'Preview', bs: 'Pregled' },
  share: { en: 'Share', bs: 'Podijeli' },
  invalidProjectFile: { en: 'Invalid project file', bs: 'Nevažeća projektna datoteka' },
  failedToParseJson: { en: 'Failed to parse JSON file', bs: 'Greška pri čitanju JSON datoteke' },

  // === Canvas ===
  noPages: { en: 'No pages', bs: 'Nema stranica' },
  createFirstPage: { en: 'Create your first page from the left panel', bs: 'Kreirajte prvu stranicu iz lijevog panela' },
  locked: { en: 'Locked', bs: 'Zaključano' },
  addPage: { en: 'Add page', bs: 'Dodaj stranicu' },
  pageCount: { en: 'page(s)', bs: 'stranica' },

  // === RightSidebar ===
  selectElement: { en: 'Select an element to edit its properties', bs: 'Odaberite element za uređivanje svojstava' },
  elementNotFound: { en: 'Element not found', bs: 'Element nije pronađen' },
  properties: { en: 'Properties', bs: 'Svojstva' },
  selected: { en: 'selected', bs: 'odabrano' },
  x: { en: 'X', bs: 'X' },
  y: { en: 'Y', bs: 'Y' },
  w: { en: 'W', bs: 'Š' },
  h: { en: 'H', bs: 'V' },
  rotation: { en: 'Rotation', bs: 'Rotacija' },
  lock: { en: 'Lock', bs: 'Zaključaj' },
  hidden: { en: 'Hidden', bs: 'Skriveno' },
  visible: { en: 'Visible', bs: 'Vidljivo' },
  back: { en: 'Back', bs: 'Pozadi' },
  sendToBack: { en: 'Send to back', bs: 'Pošalji na pozadinu' },
  bwd: { en: 'Bwd', bs: 'Nazad' },
  sendBackward: { en: 'Send backward', bs: 'Pomakni nazad' },
  fwd: { en: 'Fwd', bs: 'Naprijed' },
  bringForward: { en: 'Bring forward', bs: 'Pomakni naprijed' },
  front: { en: 'Front', bs: 'Ispred' },
  bringToFront: { en: 'Bring to front', bs: 'Dovedi na vrh' },
  duplicate: { en: 'Duplicate', bs: 'Dupliraj' },
  delete_: { en: 'Delete', bs: 'Obriši' },

  // Text properties
  text: { en: 'Text', bs: 'Tekst' },
  fontSize: { en: 'Font Size', bs: 'Veličina fonta' },
  fontWeight: { en: 'Font Weight', bs: 'Debljina fonta' },
  light: { en: 'Light', bs: 'Tanko' },
  regular: { en: 'Regular', bs: 'Obično' },
  medium: { en: 'Medium', bs: 'Srednje' },
  semibold: { en: 'Semibold', bs: 'Polumasno' },
  bold: { en: 'Bold', bs: 'Masno' },
  black: { en: 'Black', bs: 'Crno' },
  color: { en: 'Color', bs: 'Boja' },
  align: { en: 'Align', bs: 'Poravnanje' },
  left: { en: 'Left', bs: 'Lijevo' },
  center: { en: 'Center', bs: 'Centar' },
  right: { en: 'Right', bs: 'Desno' },
  lineHeight: { en: 'Line Height', bs: 'Visina reda' },

  // Image properties
  replaceImage: { en: 'Replace Image', bs: 'Zamijeni sliku' },
  objectFit: { en: 'Object Fit', bs: 'Uklapanje objekta' },
  cover: { en: 'Cover', bs: 'Pokrij' },
  contain: { en: 'Contain', bs: 'Uklopi' },

  // Shape properties
  shape: { en: 'Shape', bs: 'Oblik' },
  rectangle: { en: 'Rectangle', bs: 'Pravougaonik' },
  circle: { en: 'Circle', bs: 'Krug' },
  line: { en: 'Line', bs: 'Linija' },
  fill: { en: 'Fill', bs: 'Ispuna' },
  stroke: { en: 'Stroke', bs: 'Okvir' },
  strokeWidth: { en: 'Stroke Width', bs: 'Debljina okvira' },
  cornerRadius: { en: 'Corner Radius', bs: 'Radijus ugla' },

  // SVG properties
  fillOverride: { en: 'Fill Override', bs: 'Zamjena ispune' },
  svgMarkup: { en: 'SVG markup', bs: 'SVG oznake' },
  chars: { en: 'chars', bs: 'znakova' },

  // Menu properties
  useMenuPanel: { en: 'Use the Menu panel to edit menu content, categories and items.', bs: 'Koristite Meni panel za uređivanje sadržaja menija, kategorija i stavki.' },
  categories: { en: 'categories', bs: 'kategorija' },
  items: { en: 'items', bs: 'stavki' },

  // === SidePanel ===
  closePanel: { en: 'Close panel', bs: 'Zatvori panel' },

  // === IconRail ===
  design: { en: 'Design', bs: 'Dizajn' },
  elements: { en: 'Elements', bs: 'Elementi' },
  textNav: { en: 'Text', bs: 'Tekst' },
  uploads: { en: 'Uploads', bs: 'Dodaci' },
  background: { en: 'Background', bs: 'Pozadina' },
  pages: { en: 'Pages', bs: 'Stranice' },
  menu: { en: 'Menu', bs: 'Meni' },

  // === PreviewOverlay ===
  exitPreview: { en: 'Exit preview (Esc)', bs: 'Zatvori pregled (Esc)' },

  // === BackgroundPanel ===
  pageBackground: { en: 'Page Background', bs: 'Pozadina stranice' },
  colorTab: { en: 'color', bs: 'boja' },
  gradientTab: { en: 'gradient', bs: 'gradijent' },
  imageTab: { en: 'image', bs: 'slika' },
  presets: { en: 'Presets', bs: 'Predlošci' },
  from: { en: 'From', bs: 'Od' },
  to: { en: 'To', bs: 'Do' },
  angle: { en: 'Angle', bs: 'Ugao' },
  changeImage: { en: 'Change Image', bs: 'Promijeni sliku' },
  fit: { en: 'Fit', bs: 'Uklapanje' },
  fillOption: { en: 'Fill', bs: 'Ispuni' },
  opacity: { en: 'Opacity', bs: 'Prozirnost' },
  backgroundPreview: { en: 'Background preview', bs: 'Pregled pozadine' },

  // === DesignPanel ===
  addA4Page: { en: '+ Add A4 Page', bs: '+ Dodaj A4 stranicu' },
  rename: { en: 'Rename', bs: 'Preimenuj' },
  moveUp: { en: 'Move up', bs: 'Pomakni gore' },
  moveDown: { en: 'Move down', bs: 'Pomakni dolje' },

  // === ElementsPanel ===
  searchElements: { en: 'Search elements', bs: 'Pretraži elemente' },
  square: { en: 'Square', bs: 'Kvadrat' },
  shapes: { en: 'Shapes', bs: 'Oblici' },
  roundedRect: { en: 'Rounded Rect', bs: 'Zaobljeni pravougaonik' },
  upload: { en: 'Upload', bs: 'Otpremi' },
  photo: { en: 'Photo', bs: 'Fotografija' },
  uploadAnImage: { en: 'Upload an image', bs: 'Otpremite sliku' },
  svg: { en: 'SVG', bs: 'SVG' },
  importSvgFile: { en: 'Import SVG file', bs: 'Uvezite SVG datoteku' },

  // === MenuPanel ===
  menuComponent: { en: 'Menu Component', bs: 'Meni komponenta' },
  addStructuredMenus: { en: 'Add structured menus to your design', bs: 'Dodajte strukturirane menije u vaš dizajn' },
  addMenuComponent: { en: '+ Add Menu Component', bs: '+ Dodaj meni komponentu' },
  restaurantMenu: { en: 'Restaurant Menu', bs: 'Restoranski meni' },
  restaurantMenuDetail: { en: '3 categories · Classic', bs: '3 kategorije · Klasičan' },
  cafeMenu: { en: 'Cafe Menu', bs: 'Kafić meni' },
  cafeMenuDetail: { en: '2 categories · Modern', bs: '2 kategorije · Moderan' },
  barMenu: { en: 'Bar Menu', bs: 'Bar meni' },
  barMenuDetail: { en: '2 categories · Elegant', bs: '2 kategorije · Elegantan' },
  menuTip: { en: 'Tip: Click on a Menu element on the canvas, then use this panel to edit its categories and items.', bs: 'Savjet: Kliknite na Meni element na platnu, zatim koristite ovaj panel za uređivanje kategorija i stavki.' },
  editMenu: { en: 'Edit Menu', bs: 'Uredi meni' },
  editingSelectedMenu: { en: 'Editing selected menu component', bs: 'Uređivanje odabranog meni elementa' },
  styleSettings: { en: 'Style Settings', bs: 'Postavke stila' },
  currencySymbol: { en: 'Currency Symbol', bs: 'Simbol valute' },
  headingSize: { en: 'Heading Size', bs: 'Veličina naslova' },
  itemSize: { en: 'Item Size', bs: 'Veličina stavke' },
  spacing: { en: 'Spacing', bs: 'Razmak' },
  dottedLeaders: { en: 'Dotted leaders', bs: 'Točkaste linije' },
  newCategory: { en: 'New Category', bs: 'Nova kategorija' },
  newItem: { en: 'New Item', bs: 'Nova stavka' },
  itemName: { en: 'Item name', bs: 'Naziv stavke' },
  descriptionOptional: { en: 'Description (optional)', bs: 'Opis (opcionalno)' },
  addItem: { en: '+ Add Item', bs: '+ Dodaj stavku' },
  addCategory: { en: '+ Add Category', bs: '+ Dodaj kategoriju' },

  // === PagesPanel ===
  current: { en: 'Current', bs: 'Trenutna' },
  addPageButton: { en: '+ Add Page', bs: '+ Dodaj stranicu' },

  // === TextPanel ===
  searchFonts: { en: 'Search fonts and combinations', bs: 'Pretraži fontove i kombinacije' },
  addTextBox: { en: 'Add a text box', bs: 'Dodaj polje za tekst' },
  defaultTextStyles: { en: 'Default text styles', bs: 'Podrazumijevani stilovi teksta' },
  addHeading: { en: 'Add a heading', bs: 'Dodaj naslov' },
  addSubheading: { en: 'Add a subheading', bs: 'Dodaj podnaslov' },
  addBodyText: { en: 'Add a little bit of body text', bs: 'Dodaj tekst sadržaja' },

  // === UploadsPanel ===
  searchKeywords: { en: 'Search keywords, tags, color', bs: 'Pretraži ključne riječi, oznake, boju' },
  uploadFiles: { en: 'Upload files', bs: 'Otpremi datoteke' },
  importSvg: { en: 'Import SVG', bs: 'Uvezi SVG' },
  uploadStoreOrganize: { en: 'Upload, store and organize', bs: 'Otpremite, pohranite i organizirajte' },
  uploadDescription: { en: 'Upload any file and organize them into folders for easy access when designing', bs: 'Otpremite bilo koju datoteku i organizirajte ih u mape za lakši pristup prilikom dizajniranja' },

  // === Language ===
  language: { en: 'Language', bs: 'Jezik' },
  english: { en: 'English', bs: 'Engleski' },
  bosnian: { en: 'Bosnian', bs: 'Bosanski' },

  // === Templates Page ===
  templates: { en: 'Templates', bs: 'Predlošci' },
  templatesDescription: { en: 'Start from a professionally designed template', bs: 'Započnite od profesionalno dizajniranog predloška' },
  useTemplate: { en: 'Use Template', bs: 'Koristi predložak' },
  backToEditor: { en: 'Back to Editor', bs: 'Nazad na uređivač' },
  restaurantTemplates: { en: 'Restaurant Templates', bs: 'Restoranski predlošci' },
  cafeTemplates: { en: 'Cafe Templates', bs: 'Predlošci za kafiće' },
  barTemplates: { en: 'Bar Templates', bs: 'Bar predlošci' },

  // Template names
  classicBistro: { en: 'Classic Bistro', bs: 'Klasični bistro' },
  classicBistroDesc: { en: 'Elegant restaurant menu with warm tones', bs: 'Elegantan restoranski meni sa toplim tonovima' },
  modernGrill: { en: 'Modern Grill', bs: 'Moderni roštilj' },
  modernGrillDesc: { en: 'Bold dark theme for steakhouses and grills', bs: 'Upečatljiva tamna tema za roštiljanice' },
  italianTrattoria: { en: 'Italian Trattoria', bs: 'Italijanska trattoria' },
  italianTrattoriaDesc: { en: 'Rustic Italian restaurant style', bs: 'Rustikalni stil italijanskog restorana' },
  coffeehouse: { en: 'Coffeehouse', bs: 'Kafana' },
  coffeehouseDesc: { en: 'Cozy coffee shop with pastries', bs: 'Ugodan kafić sa pecivima' },
  modernCafe: { en: 'Modern Café', bs: 'Moderni kafić' },
  modernCafeDesc: { en: 'Clean minimal cafe design', bs: 'Čist minimalni dizajn kafića' },
  cocktailBar: { en: 'Cocktail Bar', bs: 'Koktel bar' },
  cocktailBarDesc: { en: 'Sophisticated cocktail lounge menu', bs: 'Sofisticirani meni koktel bara' },
  wineBar: { en: 'Wine Bar', bs: 'Vinski bar' },
  wineBarDesc: { en: 'Elegant wine list presentation', bs: 'Elegantna prezentacija vinske karte' },
} as const;

export type TranslationKey = keyof typeof translations;

export function t(key: TranslationKey, lang: Language): string {
  return translations[key][lang];
}
