/**
 * Toolbox Vacation editor JavaScript.
 * Handles the HTML/plain-text editor toggle and optional datepickers.
 * Copyright (C) Gianluca Giacometti
 * GPL-3.0-or-later (same license as the original Toolbox script).
 */

"use strict";

$(document).ready(function() {
    if (!window.rcmail) {
        return;
    }

    rcmail.addEventListener('init', function() {
        if (rcmail.env.cur_section !== 'vacation' ||
            (rcmail.env.action !== 'plugin.toolbox.edit' &&
             rcmail.env.action !== 'plugin.toolbox.add')) {
            return;
        }

        // The module exposes a format only when the calendar option is enabled.
        var calendarFormat = rcmail.env.toolbox_vacation_calendar_format;
        if (typeof calendarFormat === 'string' && typeof $.fn.datepicker === 'function') {
            $('#rcmfd_vacationactivefrom, #rcmfd_vacationactiveuntil').datepicker({
                dateFormat: calendarFormat,
                changeMonth: true,
                changeYear: true,
                showOtherMonths: true,
                selectOtherMonths: true
            });
        }

        var body = $('#rcmfd_vacationbody');
        var toggle = $('#rcmfd_vacationhtmleditor');
        var editorId = body.prop('id');

        // Let Roundcube restore the checkbox if conversion is cancelled.
        body.data('control', toggle);

        toggle.on('click', function() {
            if (rcmail.busy) {
                this.checked = !this.checked;
                return;
            }

            // Initialise the wrapper before the first switch to HTML.
            if (!rcmail.editor || rcmail.editor.id !== editorId) {
                if (!this.checked) {
                    return;
                }
                rcmail.editor_init(rcmail.env.editor_config, editorId);
            }

            rcmail.command('toggle-editor', {id: editorId, html: this.checked});
        });

        rcmail.enable_command('toggle-editor', true);
        if (body.hasClass('mce_editor')) {
            rcmail.editor_init(rcmail.env.editor_config, editorId);
        }

        // The shared Toolbox save command submits the form directly. Flush
        // TinyMCE's current content and keep the submitted mode consistent.
        rcmail.addEventListener('beforeplugin.toolbox.save', function() {
            var editor = rcmail.editor && rcmail.editor.id === editorId ? rcmail.editor : null;
            var html = !!(editor && editor.is_html());

            // Do not save an HTML textarea while its editor is still starting.
            if (rcmail.busy || toggle.prop('checked') !== html) {
                return false;
            }

            if (editor) {
                editor.save();
            }
        });
    });
});

// END OF FILE
