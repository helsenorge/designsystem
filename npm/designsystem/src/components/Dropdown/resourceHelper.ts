import type { HNDesignsystemDropdown } from '../../resources/Resources';

import { LanguageLocales } from '../../constants';
import enGB from '../../resources/HN.Designsystem.Dropdown.en-GB.json';
import nbNO from '../../resources/HN.Designsystem.Dropdown.nb-NO.json';
import nnNO from '../../resources/HN.Designsystem.Dropdown.nn-NO.json';
import seNO from '../../resources/HN.Designsystem.Dropdown.se-NO.json';

export const getResources = (language: LanguageLocales): HNDesignsystemDropdown => {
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
