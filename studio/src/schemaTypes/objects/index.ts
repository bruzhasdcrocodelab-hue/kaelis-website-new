import seo from './templates/seo'
import imageWithAlt from './templates/imageWithAlt'
import linkBreadcrumbs from './templates/linkBreadcrumbs'
import tarotExample from './templates/tarotExample'
import tarotFaqItem from './templates/tarotFaqItem'
import tarotLearning from './templates/tarotLearning'
import tarotPageHero from './templates/tarotPageHero'
import tarotPageSeo from './templates/tarotPageSeo'
import tarotPageSpreadsSection from './templates/tarotPageSpreadsSection'
import {tarotCardPageSectionTypes} from './templates/tarotCardPageSections'

export default [
  seo,
  imageWithAlt,
  linkBreadcrumbs,
  tarotExample,
  tarotFaqItem,
  tarotLearning,
  tarotPageHero,
  tarotPageSeo,
  tarotPageSpreadsSection,
  ...tarotCardPageSectionTypes,
]
