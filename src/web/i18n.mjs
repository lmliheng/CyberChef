/**
 * @license Apache-2.0
 *
 * Chinese (Simplified) UI localisation layer.
 *
 * The English operation names stay the internal identifiers (recipes, URLs and
 * local storage all use them), so this module only supplies the strings that
 * are shown to the user.
 */

import zh from "./i18n/zh-CN.json" with { type: "json" };

const ops = zh.operations || {};
const args = zh.args || {};
const cats = zh.categories || {};

/**
 * Localised display name for an operation.
 *
 * @param {string} name - English operation name (internal identifier)
 * @returns {string}
 */
export function opName(name) {
    return (ops[name] && ops[name].name) || name;
}

/**
 * Localised description for an operation.
 *
 * @param {string} name - English operation name
 * @param {string} fallback - English description
 * @returns {string}
 */
export function opDesc(name, fallback) {
    return (ops[name] && ops[name].desc) || fallback;
}

/**
 * Localised label for an operation argument.
 *
 * @param {string} name - English argument name
 * @returns {string}
 */
export function argLabel(name) {
    return args[name] || name;
}

/**
 * Localised category name.
 *
 * @param {string} name - English category name
 * @returns {string}
 */
export function categoryName(name) {
    return cats[name] || name;
}

export default zh;
