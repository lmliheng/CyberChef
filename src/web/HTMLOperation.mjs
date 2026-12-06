/**
 * @author n1474335 [n1474335@gmail.com]
 * @copyright Crown Copyright 2016
 * @license Apache-2.0
 */

import HTMLIngredient from "./HTMLIngredient.mjs";
import Utils from "../core/Utils.mjs";
import {opName, opDesc} from "./i18n.mjs";
import url from "url";


/**
 * Object to handle the creation of operations.
 */
class HTMLOperation {

    /**
     * HTMLOperation constructor.
     *
     * @param {string} name - The name of the operation.
     * @param {Object} config - The configuration object for this operation.
     * @param {App} app - The main view object for CyberChef.
     * @param {Manager} manager - The CyberChef event manager.
     */
    constructor(name, config, app, manager) {
        this.app         = app;
        this.manager     = manager;

        this.name        = name;
        this.displayName = opName(name);
        this.highlighted = false;
        this.description = opDesc(name, config.description);
        this.infoURL     = config.infoURL;
        this.manualBake  = config.manualBake || false;
        this.config      = config;
        this.ingList     = [];

        for (let i = 0; i < config.args.length; i++) {
            const ing = new HTMLIngredient(config.args[i], this.app, this.manager);
            this.ingList.push(ing);
        }
    }


    /**
     * Renders the operation in HTML as a stub operation with no ingredients.
     *
     * @param {boolean} removeIcon - show icon for removing operation
     * @param {string} elementId - element ID for aria usage
     * @returns {string}
     */
    toStubHtml(removeIcon = false, elementId = null) {
        let html = "<li class='operation'";

        html += ` data-op-name="${Utils.escapeHtml(this.name)}"`;

        if (elementId) {
            html += ` id='${elementId}'`;
        }

        if (this.description) {
            const infoLink = this.infoURL ? `<hr>${titleFromWikiLink(this.infoURL)}` : "";
            const signature = this.signatureHtml();
            const content = Utils.escapeHtml(this.description + signature + infoLink);

            html += ` data-container='body' data-toggle='popover' data-placement='right'
                data-content="${content}" data-html='true' data-trigger='hover'
                data-boundary='viewport' role='button'`;
        }

        html += ">" + (this.highlighted ? this.displayName : Utils.escapeHtml(this.displayName));

        if (removeIcon) {
            html += "<i class='material-icons remove-icon op-icon'>delete</i>";
        }

        html += "</li>";

        return html;
    }


    /**
     * Renders the operation's argument signature for the hover card.
     *
     * @returns {string}
     */
    signatureHtml() {
        if (!this.ingList.length) {
            return "<br><br><b>参数：</b>无";
        }

        const counts = new Map();
        for (const ing of this.ingList) {
            counts.set(ing.label, (counts.get(ing.label) || 0) + 1);
        }

        const params = [...counts].map(([label, n]) =>
            Utils.escapeHtml(label) + (n > 1 ? `（×${n}）` : ""));
        return `<br><br><b>参数：</b>${params.join("、")}`;
    }


    /**
     * Renders the operation in HTML as a full operation with ingredients.
     *
     * @returns {string}
     */
    toFullHtml() {
        let html = `<div class="op-title" data-op-name="${Utils.escapeHtml(this.name)}">${Utils.escapeHtml(this.displayName)}</div>
        <div class="ingredients">`;

        for (let i = 0; i < this.ingList.length; i++) {
            html += this.ingList[i].toHtml();
        }

        html += `</div>
        <div class="recip-icons">
            <i class="material-icons breakpoint" title="设置断点" break="false" data-help-title="设置断点" data-help="在操作上设置断点后，配方执行到该操作时会暂停。">pause</i>
            <i class="material-icons disable-icon" title="禁用操作" disabled="false" data-help-title="禁用操作" data-help="禁用操作后，烘焙配方时不会执行该操作。执行会跳过被禁用的操作，继续处理后续操作。">not_interested</i>
            <i class="material-icons hide-args-icon" title="隐藏操作参数" hide-args="false" data-help-title="隐藏操作参数" data-help="隐藏操作参数可以节省配方面板的空间，执行时仍会使用已选定的参数。">keyboard_arrow_up</i>
        </div>
        <div class="clearfix">&nbsp;</div>`;

        return html;
    }


    /**
     * Highlights searched strings in the name and description of the operation.
     *
     * @param {[[number]]} nameIdxs - Indexes of the search strings in the operation name [[start, length]]
     * @param {[[number]]} descIdxs - Indexes of the search strings in the operation description [[start, length]]
     */
    highlightSearchStrings(nameIdxs, descIdxs) {
        if (nameIdxs.length && typeof nameIdxs[0][0] === "number") {
            const target = this.displayName;
            let opName = "",
                pos = 0;

            nameIdxs.forEach(idxs => {
                const [start, length] = idxs;
                if (typeof start !== "number") return;
                opName += Utils.escapeHtml(target.slice(pos, start)) + "<b>" +
                    Utils.escapeHtml(target.slice(start, start + length)) + "</b>";
                pos = start + length;
            });
            opName += Utils.escapeHtml(target.slice(pos, target.length));
            this.displayName = opName;
            this.highlighted = true;
        }

        if (this.description && descIdxs.length && descIdxs[0][0] >= 0) {
            // Find HTML tag offsets
            const re = /<[^>]+>/g;
            let match;
            while ((match = re.exec(this.description))) {
                // If the search string occurs within an HTML tag, return without highlighting it.
                const inHTMLTag = descIdxs.reduce((acc, idxs) => {
                    const start = idxs[0];
                    return start >= match.index && start <= (match.index + match[0].length);
                }, false);

                if (inHTMLTag) return;
            }

            let desc = "",
                pos = 0;

            descIdxs.forEach(idxs => {
                const [start, length] = idxs;
                desc += this.description.slice(pos, start) + "<b><u>" +
                    this.description.slice(start, start + length) + "</u></b>";
                pos = start + length;
            });
            desc += this.description.slice(pos, this.description.length);
            this.description = desc;
        }
    }

}


/**
 * Given a URL for a Wikipedia (or other wiki) page, this function returns a link to that page.
 *
 * @param {string} urlStr
 * @returns {string}
 */
function titleFromWikiLink(urlStr) {
    const urlObj = url.parse(urlStr);
    let wikiName = "",
        pageTitle = "";

    switch (urlObj.host) {
        case "forensics.wiki":
            wikiName = "Forensics Wiki";
            pageTitle = Utils.toTitleCase(urlObj.path.replace(/\//g, "").replace(/_/g, " "));
            break;
        case "wikipedia.org":
            wikiName = "Wikipedia";
            pageTitle = urlObj.pathname.substr(6).replace(/_/g, " "); // Chop off '/wiki/'
            break;
        default:
            // Not a wiki link, return full URL
            return `<a href='${urlStr}' target='_blank'>More Information<i class='material-icons inline-icon'>open_in_new</i></a>`;
    }

    return `<a href='${urlObj.href}' target='_blank'>${pageTitle}<i class='material-icons inline-icon'>open_in_new</i></a> on ${wikiName}`;
}

export default HTMLOperation;
