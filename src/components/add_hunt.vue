<!-- Scripts -->

<script setup>
import { ref, defineEmits, defineProps } from 'vue';
import SvgIcon from '@jamescoyle/vue-icon';

import { mdiPlusCircle, mdiSquareEditOutline, mdiCancel } from '@mdi/js';

import toastr from 'toastr';
import 'toastr/build/toastr.min.css';

import { createHunt, updateHunt } from '../services/huntService';

// Props and events
const { edited_ID, hunts } = defineProps(['edited_ID', 'hunts']);

const emit = defineEmits(['close']);

// Form
const form = ref({
    name: '',
    move1: '',
    move1pp: null,
    move2: '',
    move2pp: null,
    move3: '',
    move3pp: null,
    move4: '',
    move4pp: null,
});

const empty_fields = ref({});
const window_open = ref(true);
const saving = ref(false);

// Currently edited hunt
const edited_hunt = edited_ID !== true ? hunts[edited_ID] : null;

toastr.options = {
    positionClass: 'toast-bottom-right',
};

// Fill form when editing
if (edited_hunt) {
    Object.assign(form.value, {
        name: edited_hunt.name,
        move1: edited_hunt.move1,
        move1pp: edited_hunt.move1pp,
        move2: edited_hunt.move2,
        move2pp: edited_hunt.move2pp,
        move3: edited_hunt.move3,
        move3pp: edited_hunt.move3pp,
        move4: edited_hunt.move4,
        move4pp: edited_hunt.move4pp,
    });
}

/**
 * Validate form fields
 */
function all_fields_valid() {
    empty_fields.value = {};

    let valid = true;

    if (edited_ID === true) {
        if (!form.value.name?.trim()) {
            empty_fields.value.name = ['You need a name!'];
            valid = false;
        } else if (!unique_name(form.value.name)) {
            empty_fields.value.name = ['You need a unique name!'];
            valid = false;
        }
    }

    // Move 1 is mandatory
    if (!form.value.move1?.trim()) {
        empty_fields.value.move1 = ['You need Move 1!'];
        valid = false;
    }

    if (
        form.value.move1pp === null ||
        form.value.move1pp === '' ||
        Number(form.value.move1pp) < 1 ||
        Number(form.value.move1pp) > 64
    ) {
        empty_fields.value.move1pp = ['You need valid PP for Move 1!'];
        valid = false;
    }

    // Moves 2, 3 and 4 are optional,
    // but require PP when a move is entered.
    for (let i = 2; i <= 4; i++) {
        const move = form.value[`move${i}`];
        const pp = form.value[`move${i}pp`];

        if (move && !move.trim()) {
            empty_fields.value[`move${i}`] = ['Invalid move!'];
            valid = false;
        }

        if (
            move &&
            (pp === null || pp === '' || Number(pp) < 1 || Number(pp) > 64)
        ) {
            empty_fields.value[`move${i}pp`] = [`You need PP for Move ${i}!`];
            valid = false;
        }

        if (!move && pp !== null && pp !== '') {
            empty_fields.value[`move${i}`] = [`You need Move ${i}!`];
            valid = false;
        }
    }

    return valid;
}

/**
 * Check for unique hunt names
 */
function unique_name(name) {
    return !hunts.some((hunt, index) => {
        return (
            hunt.name.toLowerCase() === name.trim().toLowerCase() &&
            (edited_ID === true || index !== edited_ID)
        );
    });
}

/**
 * Close dialog
 */
function exit_hunt_window() {
    window_open.value = false;
    emit('close');
}

/**
 * Create or update hunt
 */
async function submit_hunt() {
    if (saving.value || !all_fields_valid()) {
        return;
    }

    saving.value = true;

    try {
        const huntData = {
            name: form.value.name?.trim() || edited_hunt.name,
            move1: form.value.move1.trim(),
            move1pp: Number(form.value.move1pp),
            move2: form.value.move2 || null,
            move2pp: form.value.move2 ? Number(form.value.move2pp) : null,
            move3: form.value.move3 || null,
            move3pp: form.value.move3 ? Number(form.value.move3pp) : null,
            move4: form.value.move4 || null,
            move4pp: form.value.move4 ? Number(form.value.move4pp) : null,
        };

        if (edited_ID === true) {
            // Save new hunt to SQLite
            const newHunt = await createHunt(huntData.name);

            // Save moves to the newly created database record
            const savedHunt = await updateHunt(newHunt.id, huntData);

            hunts.push(savedHunt);

            toastr.success('Hunt Created!');
        } else {
            // Update existing SQLite record
            const updatedHunt = await updateHunt(edited_hunt.id, huntData);

            Object.assign(edited_hunt, updatedHunt);

            toastr.success('Hunt Updated!');
        }

        exit_hunt_window();
    } catch (error) {
        console.error('Hunt save failed:', error);

        toastr.error(error.response?.data?.error || 'Could not save hunt!');
    } finally {
        saving.value = false;
    }
}
</script>

<!-- Page Layout -->
<template>
    <v-dialog v-model="window_open">
        <v-card>
            <!-- 
                New Hunt Banner
                Will only appear when adding a hunt
            -->
            <v-toolbar v-if="edited_ID === true" color="error" class="pa-4">
                <v-col class="d-flex">
                    <svg-icon type="mdi" :path="mdiPlusCircle"></svg-icon>
                    Create Hunt
                </v-col>
            </v-toolbar>

            <!--
                Edit Hunt
                Will only appear when editing an existing hunt
            -->
            <v-toolbar v-if="edited_ID !== true" color="error" class="pa-4">
                <v-col class="d-flex">
                    <svg-icon
                        type="mdi"
                        :path="mdiSquareEditOutline"
                    ></svg-icon>
                    Editing: {{ form.name }}
                </v-col>
            </v-toolbar>

            <v-card-text>
                <v-form @submit.prevent="submit_hunt">
                    <!-- 
                        Name
                        Only shows if adding hunt
                    -->
                    <v-text-field
                        v-if="edited_ID === true"
                        label="Name"
                        type="text"
                        v-model="form.name"
                        variant="outlined"
                        :error-messages="empty_fields.name"
                    ></v-text-field>

                    <!-- Move 1 -->
                    <v-row size="5" density="compact">
                        <v-col cols="3">
                            <v-text-field
                                label="Move 1"
                                type="text"
                                v-model="form.move1"
                                variant="outlined"
                                :error-messages="empty_fields.move1"
                            ></v-text-field>
                        </v-col>
                        <v-col cols="2">
                            <v-number-input
                                label="PP"
                                type="number"
                                v-model="form.move1pp"
                                variant="outlined"
                                inset="true"
                                control-variant="stacked"
                                :max="64"
                                :min="1"
                                :error-messages="empty_fields.move1pp"
                            ></v-number-input>
                        </v-col>
                    </v-row>

                    <!-- Move 2 -->
                    <v-row size="5" density="compact">
                        <v-col cols="3">
                            <v-text-field
                                label="Move 2"
                                type="text"
                                v-model="form.move2"
                                variant="outlined"
                                :error-messages="empty_fields.move2"
                            ></v-text-field>
                        </v-col>
                        <v-col cols="2">
                            <v-number-input
                                label="PP"
                                type="number"
                                v-model="form.move2pp"
                                variant="outlined"
                                inset="true"
                                control-variant="stacked"
                                :max="64"
                                :min="1"
                                :error-messages="empty_fields.move2pp"
                            ></v-number-input>
                        </v-col>
                    </v-row>

                    <!-- Move 3 -->
                    <v-row size="5" density="compact">
                        <v-col cols="3">
                            <v-text-field
                                label="Move 3"
                                type="text"
                                v-model="form.move3"
                                variant="outlined"
                                :error-messages="empty_fields.move3"
                            ></v-text-field>
                        </v-col>
                        <v-col cols="2">
                            <v-number-input
                                label="PP"
                                type="number"
                                v-model="form.move3pp"
                                variant="outlined"
                                inset="true"
                                control-variant="stacked"
                                :max="64"
                                :min="1"
                                :error-messages="empty_fields.move3pp"
                            ></v-number-input>
                        </v-col>
                    </v-row>

                    <!-- Move 4 -->
                    <v-row size="5" density="compact">
                        <v-col cols="3">
                            <v-text-field
                                label="Move 4"
                                type="text"
                                v-model="form.move4"
                                variant="outlined"
                                :error-messages="empty_fields.move4"
                            ></v-text-field>
                        </v-col>
                        <v-col cols="2">
                            <v-number-input
                                label="PP"
                                type="number"
                                v-model="form.move4pp"
                                variant="outlined"
                                inset="true"
                                control-variant="stacked"
                                :max="64"
                                :min="1"
                                :error-messages="empty_fields.move4pp"
                            ></v-number-input>
                        </v-col>
                    </v-row>

                    <!-- Bottom Buttons -->
                    <v-card-actions class="justify-end">
                        <!--
                            Add Button
                            Will only show when adding hunt
                        -->
                        <v-btn
                            v-if="edited_ID === true"
                            type="submit"
                            variant="flat"
                            color="error"
                            :disabled="saving"
                        >
                            <svg-icon
                                type="mdi"
                                :path="mdiPlusCircle"
                            ></svg-icon>
                            Create
                        </v-btn>

                        <!--
                            Edit Button
                            Will only show when editing hunt
                        -->
                        <v-btn
                            v-if="edited_ID !== true"
                            type="submit"
                            variant="flat"
                            color="green"
                            :disabled="saving"
                        >
                            <svg-icon
                                type="mdi"
                                :path="mdiSquareEditOutline"
                            ></svg-icon>
                            Update
                        </v-btn>

                        <!-- Cancel Button -->
                        <v-btn
                            type="button"
                            variant="flat"
                            color="grey"
                            @click="exit_hunt_window"
                        >
                            <svg-icon type="mdi" :path="mdiCancel"></svg-icon>
                            Cancel
                        </v-btn>
                    </v-card-actions>
                </v-form>
            </v-card-text>
        </v-card>
    </v-dialog>
</template>

<style scoped>
@import 'https://cdnjs.cloudflare.com/ajax/libs/MaterialDesign-Webfont/7.4.47/css/materialdesignicons.min.css';
</style>
