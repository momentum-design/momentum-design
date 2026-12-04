import { css } from 'lit';

import dropdownStyles from '../sidenavigation/sidenavigation.dropdown.styles';

const styles = css`
  :host {
    display: flex;
  }

  :host([aria-orientation='horizontal']) {
    flex-direction: row;
  }

  :host([aria-orientation='vertical']) {
    flex-direction: column;
  }
`;

export default [styles, dropdownStyles];
