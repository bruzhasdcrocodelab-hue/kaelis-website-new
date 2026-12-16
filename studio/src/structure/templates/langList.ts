import {MasterDetailIcon} from '@sanity/icons'
import type {StructureBuilder} from 'sanity/structure'
import {documentLanguages} from '../../documentLanguages'

const languageCodes = documentLanguages.map(({value}) => value)
const apiVersion = '2025-02-19'

export const langList = (S: StructureBuilder, title: string, name: string) =>
  S.listItem()
    .title(title)
    .icon(MasterDetailIcon)
    .child(
      S.list()
        .title(`${title} by language`)
        .items([
          ...documentLanguages.map(({title: languageTitle, value}) =>
            S.listItem()
              .title(languageTitle)
              .child(
                S.documentList()
                  .title(`${languageTitle} ${title}`)
                  .apiVersion(apiVersion)
                  .filter('_type == $name && language == $language')
                  .params({name, language: value}),
              ),
          ),
          S.listItem()
            .title('Other')
            .child(
              S.documentList()
                .title(`Other ${title}`)
                .apiVersion(apiVersion)
                .filter('_type == $name && (!defined(language) || !(language in $languageCodes))')
                .params({name, languageCodes}),
            ),
        ]),
    )
