import { escapeAttr, escapeText } from "./m/escape.js";
import { PARAM_KINDS, PRIMITIVE_TYPE_GROUPS } from "./m/types.js";

/**
 * Framework dropdown for M types (group headers via `.dropdown-menu-group`).
 *
 * @param {{
 *   id: string,
 *   selected: string,
 *   includeRecord?: boolean,
 *   includeCustom?: boolean,
 *   valueClass?: string,
 *   grid?: boolean | number,
 *   gridCols?: number,
 * }} options
 */
export function typeDropdownHtml({
  id,
  selected,
  includeRecord = false,
  includeCustom = false,
  valueClass = "",
  grid = false,
  gridCols,
}) {
  const selectedValue = selected || "text";
  const triggerLabel = selectedValue === "custom" ? "custom…" : selectedValue;

  const groupItems = PRIMITIVE_TYPE_GROUPS.map((group) => {
    const types = includeRecord
      ? group.types
      : group.types.filter((type) => type !== "record");
    if (types.length === 0) return "";

    const items = types
      .map((type) => {
        const isSelected = type === selectedValue;
        return `<li role="none">
          <button type="button" class="dropdown-menu-item${isSelected ? " is-selected" : ""}" role="menuitem" data-value="${escapeAttr(type)}"${isSelected ? ' aria-checked="true"' : ""}>${escapeText(type)}</button>
        </li>`;
      })
      .join("");

    return `<li role="presentation">
      <div class="dropdown-menu-group">${escapeText(group.label)}</div>
    </li>${items}`;
  }).join("");

  const customItem = includeCustom
    ? `<li role="presentation"><div class="dropdown-menu-separator" role="separator"></div></li>
    <li role="none">
      <button type="button" class="dropdown-menu-item${selectedValue === "custom" ? " is-selected" : ""}" role="menuitem" data-value="custom"${selectedValue === "custom" ? ' aria-checked="true"' : ""}>custom…</button>
    </li>`
    : "";

  const valueClassAttr = valueClass ? ` ${valueClass}` : "";
  const gridAttrs = [];
  if (grid === true) {
    gridAttrs.push('data-dropdown-grid="true"');
  } else if (typeof grid === "number" && Number.isFinite(grid) && grid >= 0) {
    gridAttrs.push(`data-dropdown-grid="${escapeAttr(String(grid))}"`);
  }
  if (typeof gridCols === "number" && Number.isFinite(gridCols) && gridCols >= 1) {
    gridAttrs.push(`data-dropdown-grid-cols="${escapeAttr(String(Math.trunc(gridCols)))}"`);
  }
  const gridAttr = gridAttrs.length ? ` ${gridAttrs.join(" ")}` : "";

  return `<div class="dropdown type-dropdown" id="${escapeAttr(id)}"${gridAttr}>
    <button type="button" class="btn dropdown-trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="${escapeAttr(id)}-menu">
      <span class="dropdown-trigger-label">${escapeText(triggerLabel)}</span>
      <span class="combo-btn-chevron" aria-hidden="true"></span>
    </button>
    <ul id="${escapeAttr(id)}-menu" class="dropdown-menu hidden" role="menu" hidden>
      ${groupItems}${customItem}
    </ul>
    <input type="hidden" class="type-dropdown-value${valueClassAttr}" value="${escapeAttr(selectedValue)}" />
  </div>`;
}

/**
 * @param {{ nextId: (prefix: string) => string }} deps
 */
export function createRenderer({ nextId }) {

  /**
   * @param {{ id: string, className: string, label: string, pressed: boolean }} options
   */
  function renderToggleButton({ id, className, label, pressed }) {
    return `<button type="button" id="${id}" class="btn btn-toggle ${className}" data-toggle-button aria-pressed="${pressed ? "true" : "false"}">${escapeText(label)}</button>`;
  }

  /**
   * @param {import("./m/types.js").ScalarMeta} meta
   * @param {string} idPrefix
   * @param {{ captionClass?: string, descriptionClass?: string, hidden?: boolean }} [options]
   */
  function scalarCaptionDescriptionHtml(meta, idPrefix, options = {}) {
    const captionClass = options.captionClass || "meta-field-caption";
    const descriptionClass = options.descriptionClass || "meta-field-description";
    const hiddenAttr = options.hidden ? " hidden" : "";
    const hiddenClass = options.hidden ? " hidden" : "";

    return `
    <label class="field ${captionClass}${hiddenClass}" for="${idPrefix}-caption"${hiddenAttr}>
      <span class="field-label">Caption</span>
      <input type="text" id="${idPrefix}-caption" class="input meta-caption" value="${escapeAttr(meta.fieldCaption || "")}" placeholder="Label in the invoke dialog" />
    </label>
    <label class="field ${descriptionClass}${hiddenClass}" for="${idPrefix}-description"${hiddenAttr}>
      <span class="field-label">Description</span>
      <input type="text" id="${idPrefix}-description" class="input meta-description" value="${escapeAttr(meta.fieldDescription || "")}" placeholder="Help text for this field" />
    </label>
  `;
  }

  /**
   * @param {import("./m/types.js").ScalarMeta} meta
   * @param {string} idPrefix
   */
  function scalarSampleAllowedHtml(meta, idPrefix) {
    const sampleValues = JSON.stringify(meta.sampleValues || []);
    const allowedValues = JSON.stringify(meta.allowedValues || []);
    return `
    <div class="chip-input field-span-all meta-sample" id="${idPrefix}-sample" data-chip-values="${escapeAttr(sampleValues)}">
      <span class="field-label-line">
        <label class="field-label" for="${idPrefix}-sample-field">Sample values</label>
        <span class="field-hint">Enter or comma to add, select to remove</span>
      </span>
      <div class="chip-input-control">
        <input type="text" id="${idPrefix}-sample-field" class="input chip-input-field" placeholder="Add value…" autocomplete="off" />
      </div>
      <div class="chip-input-list" aria-live="polite"></div>
      <input type="hidden" class="chip-input-value" />
    </div>
    <div class="chip-input field-span-all meta-allowed" id="${idPrefix}-allowed" data-chip-values="${escapeAttr(allowedValues)}">
      <span class="field-label-line">
        <label class="field-label" for="${idPrefix}-allowed-field">Allowed values</label>
        <span class="field-hint">Enables dropdown in function invocation dialog</span>
      </span>
      <div class="chip-input-control">
        <input type="text" id="${idPrefix}-allowed-field" class="input chip-input-field" placeholder="Add value…" autocomplete="off" />
      </div>
      <div class="chip-input-list" aria-live="polite"></div>
      <input type="hidden" class="chip-input-value" />
    </div>
  `;
  }

  /**
   * @param {import("./m/types.js").ScalarMeta} meta
   * @param {string} idPrefix
   */
  function scalarFormatToggleHtml(meta, idPrefix) {
    return `
    ${renderToggleButton({
      id: `${idPrefix}-multiline`,
      className: "meta-multiline",
      label: "Multi-line input",
      pressed: Boolean(meta.isMultiLine),
    })}
    ${renderToggleButton({
      id: `${idPrefix}-code`,
      className: "meta-code",
      label: "Code font",
      pressed: Boolean(meta.isCode),
    })}
  `;
  }

  /**
   * @param {import("./m/types.js").RecordField} field
   * @param {number} index
   */
  function renderRecordField(field, index) {
    const id = field.id || nextId("field");
    field.id = id;
    const idPrefix = `record-${id}`;
    const panelId = `record-field-panel-${id}`;
    const title = field.name.trim() || `Field ${index + 1}`;

    return `
    <div class="record-field-card param-card expand" data-field-id="${id}">
      <div class="param-card-top">
        <button type="button" class="expand-trigger" aria-expanded="false" aria-controls="${panelId}">
          <span class="expand-icon" data-icon="chevron-right" data-icon-class="expand-icon-svg" aria-hidden="true"></span>
          <span class="expand-label record-field-title">${escapeText(title)}</span>
        </button>
        <button type="button" class="btn remove-record-field" aria-label="Remove field">
          <span data-icon="remove" data-icon-class="btn-icon-svg" aria-hidden="true"></span>
          Remove
        </button>
      </div>
      <div id="${panelId}" class="expand-panel">
        <div class="disclosure-clip">
        <div class="record-field-body">
        <div class="field-grid record-field-grid">
          <label class="field record-field-name" for="${idPrefix}-name">
            <span class="field-label">Field name</span>
            <input type="text" id="${idPrefix}-name" class="input field-name" value="${escapeAttr(field.name)}" placeholder="e.g. ColumnName" autocomplete="off" />
          </label>
          <div class="field record-field-type">
            <span class="field-label" id="${idPrefix}-type-label">Type</span>
            ${typeDropdownHtml({
              id: `${idPrefix}-type`,
              selected: field.mType,
              valueClass: "field-type",
              grid: true,
            })}
          </div>
          ${scalarCaptionDescriptionHtml(field.meta, idPrefix, {
            captionClass: "record-field-caption",
            descriptionClass: "record-field-description",
          })}
          <div class="record-field-toggles">
            ${renderToggleButton({
              id: `${idPrefix}-optional`,
              className: "field-optional",
              label: "Optional",
              pressed: Boolean(field.optional),
            })}
            ${renderToggleButton({
              id: `${idPrefix}-nullable`,
              className: "field-nullable",
              label: "Nullable",
              pressed: Boolean(field.nullable),
            })}
            ${scalarFormatToggleHtml(field.meta, idPrefix)}
          </div>
        </div>
        <div class="meta-grid record-meta-grid">
          ${scalarSampleAllowedHtml(field.meta, idPrefix)}
        </div>
      </div>
      </div>
      </div>
    </div>
  `;
  }

  /**
   * @param {import("./m/types.js").Parameter} param
   */
  function renderParameter(param) {
    const id = param.id || nextId("param");
    param.id = id;
    const panelId = `param-panel-${id}`;
    const isRecord = param.kind === PARAM_KINDS.RECORD;
    const title = param.name.trim() || "New parameter";

    const fieldsHtml = (param.fields || [])
      .map((field, index) => renderRecordField(field, index))
      .join("");

    return `
    <div class="param-card expand" data-param-id="${id}">
      <div class="param-card-top">
        <button type="button" class="expand-trigger" aria-expanded="false" aria-controls="${panelId}">
          <span class="expand-icon" data-icon="chevron-right" data-icon-class="expand-icon-svg" aria-hidden="true"></span>
          <span class="expand-label param-card-title">${escapeText(title)}</span>
        </button>
        <button type="button" class="btn remove-parameter" aria-label="Remove parameter">
          <span data-icon="remove" data-icon-class="btn-icon-svg" aria-hidden="true"></span>
          Remove
        </button>
      </div>
      <div id="${panelId}" class="expand-panel">
        <div class="disclosure-clip">
        <div class="param-card-body">
          <div class="field-grid param-field-grid">
            <label class="field param-field-name" for="param-${id}-name">
              <span class="field-label">Parameter name</span>
              <input type="text" id="param-${id}-name" class="input param-name" value="${escapeAttr(param.name)}" placeholder="e.g. StartDate" autocomplete="off" />
            </label>
            <div class="field param-field-kind">
              <span class="field-label" id="param-${id}-kind-label">Kind</span>
              <div
                class="segmented-control segmented-control--full param-kind"
                data-segmented-control-default="${isRecord ? PARAM_KINDS.RECORD : PARAM_KINDS.SCALAR}"
              >
                <div class="segmented-control-list" role="radiogroup" aria-labelledby="param-${id}-kind-label">
                  <button
                    type="button"
                    class="segmented-control-item"
                    role="radio"
                    aria-checked="${isRecord ? "false" : "true"}"
                    data-segmented-control-value="${PARAM_KINDS.SCALAR}"
                  >
                    Scalar
                  </button>
                  <button
                    type="button"
                    class="segmented-control-item"
                    role="radio"
                    aria-checked="${isRecord ? "true" : "false"}"
                    data-segmented-control-value="${PARAM_KINDS.RECORD}"
                  >
                    Record
                  </button>
                </div>
                <input
                  type="hidden"
                  class="segmented-control-value param-kind-value"
                  name="param-${id}-kind"
                  value="${isRecord ? PARAM_KINDS.RECORD : PARAM_KINDS.SCALAR}"
                />
              </div>
            </div>
            <div class="field param-field-type param-scalar-type${isRecord ? " hidden" : ""}"${isRecord ? " hidden" : ""}>
              <span class="field-label" id="param-${id}-type-label">Type</span>
              ${typeDropdownHtml({
                id: `param-${id}-type`,
                selected: param.mType,
                valueClass: "param-type",
                grid: true,
              })}
            </div>
            ${scalarCaptionDescriptionHtml(param.meta, `param-${id}`, {
              captionClass: "param-field-caption param-scalar-only",
              descriptionClass: "param-field-description param-scalar-only",
              hidden: isRecord,
            })}
            <div class="param-field-toggles">
              ${renderToggleButton({
                id: `param-${id}-optional`,
                className: "param-optional",
                label: "Optional",
                pressed: Boolean(param.optional),
              })}
              ${renderToggleButton({
                id: `param-${id}-nullable`,
                className: "param-nullable",
                label: "Nullable",
                pressed: Boolean(param.nullable),
              })}
              <span class="param-scalar-toggles param-scalar-type${isRecord ? " hidden" : ""}" ${isRecord ? "hidden" : ""}>${scalarFormatToggleHtml(param.meta, `param-${id}`)}</span>
            </div>
          </div>
          <div class="param-scalar-meta meta-grid param-meta-grid${isRecord ? " hidden" : ""}" ${isRecord ? "hidden" : ""}>
            ${scalarSampleAllowedHtml(param.meta, `param-${id}`)}
          </div>
          <div class="param-record-fields record-fields${isRecord ? "" : " hidden"}" ${isRecord ? "" : "hidden"}>
            <div class="toolbar record-fields-toolbar">
              <span class="section-title">Record fields</span>
              <div class="record-fields-toolbar-actions">
                <button type="button" class="btn toggle-all-record-fields" disabled>Expand all</button>
                <button type="button" class="btn add-record-field">
                  <span data-icon="add" data-icon-class="btn-icon-svg" aria-hidden="true"></span>
                  Add field
                </button>
              </div>
            </div>
            <div class="record-fields-list param-list">${fieldsHtml}</div>
          </div>
        </div>
      </div>
      </div>
    </div>
  `;
  }

  /**
   * @param {import("./m/types.js").FunctionExample} example
   * @param {number} index
   */
  function renderExample(example, index) {
    const id = example.id || nextId("example");
    example.id = id;
    const panelId = `example-panel-${id}`;
    const title = example.description.trim() || `Example ${index + 1}`;

    return `
    <div class="param-card expand" data-example-id="${id}">
      <div class="param-card-top">
        <button type="button" class="expand-trigger" aria-expanded="false" aria-controls="${panelId}">
          <span class="expand-icon" data-icon="chevron-right" data-icon-class="expand-icon-svg" aria-hidden="true"></span>
          <span class="expand-label param-card-title">${escapeText(title)}</span>
        </button>
        <button type="button" class="btn remove-example" aria-label="Remove example">
          <span data-icon="remove" data-icon-class="btn-icon-svg" aria-hidden="true"></span>
          Remove
        </button>
      </div>
      <div id="${panelId}" class="expand-panel">
        <div class="disclosure-clip">
        <div class="param-card-body example-field-grid">
          <label class="field example-field-description" for="example-${id}-description">
            <span class="field-label">Description</span>
            <input type="text" id="example-${id}-description" class="input example-description" value="${escapeAttr(example.description)}" placeholder="e.g. Filter last 30 days" />
          </label>
          <div class="field example-field-code">
            <span class="field-label" id="example-${id}-code-label">Code</span>
            <div
              id="example-${id}-code"
              class="code-block code-block--full example-code"
              data-code-mode="edit"
              data-code-toolbar="none"
              data-code-toolbar-actions="none"
              data-code-surface-actions="none"
              data-code-editor-label="Example code"
              aria-labelledby="example-${id}-code-label"
            >
              <div class="code-block-body">
                <pre class="line-numbers language-powerquery"><code class="language-powerquery">${escapeText(example.code)}</code></pre>
              </div>
            </div>
          </div>
          <div class="field example-field-result">
            <span class="field-label" id="example-${id}-result-label">Result</span>
            <div
              id="example-${id}-result"
              class="code-block code-block--full example-result"
              data-code-mode="edit"
              data-code-toolbar="none"
              data-code-toolbar-actions="none"
              data-code-surface-actions="none"
              data-code-highlight="false"
              data-code-line-numbers="false"
              data-code-editor-label="Example result"
              aria-labelledby="example-${id}-result-label"
            >
              <div class="code-block-body">
                <pre><code>${escapeText(example.result)}</code></pre>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  `;
  }

  return { renderParameter, renderExample, renderRecordField };
}
