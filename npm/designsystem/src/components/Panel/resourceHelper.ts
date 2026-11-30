import type { HNDesignsystemPanel } from '../../resources/Resources';

import { LanguageLocales } from '../../constants';
import enGB from '../../resources/HN.Designsystem.Panel.en-GB.json';
import nbNO from '../../resources/HN.Designsystem.Panel.nb-NO.json';
import nnNO from '../../resources/HN.Designsystem.Panel.nn-NO.json';
import seNO from '../../resources/HN.Designsystem.Panel.se-NO.json';

export const getResources = (language: LanguageLocales): HNDesignsystemPanel => {
  switch (language) {
    case LanguageLocales.ENGLISH:
      return enGB;
    case LanguageLocales.SAMI_NORTHERN:
      return seNO;
    case LanguageLocales.NORWEGIAN_NYNORSK:
      return nnNO;
    case LanguageLocales.NORWEGIAN:
    default:
      return nbNO;
  }
};
