<!-- Scripts -->
<script setup>
import { ref } from 'vue';
import SvgIcon from '@jamescoyle/vue-icon';

import { mdiCancel, mdiRestart } from '@mdi/js';

import toastr from 'toastr';
import 'toastr/build/toastr.min.css';

const { active_ID, hunts } = defineProps(['active_ID', 'hunts']);

const emit = defineEmits(['close']);

const active_hunt = hunts[active_ID];

const window_open = ref(true);

// Hunt information
const form = ref({
    name: active_hunt.name,
    move1: active_hunt.move1,
    move1pp: active_hunt.move1pp,
    move2: active_hunt.move2,
    move2pp: active_hunt.move2pp,
    move3: active_hunt.move3,
    move3pp: active_hunt.move3pp,
    move4: active_hunt.move4,
    move4pp: active_hunt.move4pp,
});

// Current PP
const move1pp_current = ref(active_hunt.move1pp);
const move2pp_current = ref(active_hunt.move2pp);
const move3pp_current = ref(active_hunt.move3pp);
const move4pp_current = ref(active_hunt.move4pp);

// Optional moves
const move2_valid = ref(!!active_hunt.move2);
const move3_valid = ref(!!active_hunt.move3);
const move4_valid = ref(!!active_hunt.move4);

// Button colors
const move1_col = ref('green');
const move2_col = ref('green');
const move3_col = ref('green');
const move4_col = ref('green');

toastr.options = {
    positionClass: 'toast-bottom-right',
};

function exit_hunt_window() {
    window_open.value = false;
    emit('close');
}

// Determine button color
function getMoveColor(current, original) {
    if (current <= 0) return 'error';
    if (current / original <= 0.25) return 'red';
    if (current / original <= 0.5) return 'orange';
    return 'green';
}

// Update all button colors
function updateColors() {
    move1_col.value = getMoveColor(move1pp_current.value, form.value.move1pp);

    move2_col.value = getMoveColor(move2pp_current.value, form.value.move2pp);

    move3_col.value = getMoveColor(move3pp_current.value, form.value.move3pp);

    move4_col.value = getMoveColor(move4pp_current.value, form.value.move4pp);
}

// Use a move
function use_move(moveNumber) {
    const pp = [
        move1pp_current,
        move2pp_current,
        move3pp_current,
        move4pp_current,
    ];

    const selectedPP = pp[moveNumber - 1];

    if (selectedPP.value <= 0) {
        toastr.warning('No PP remaining!');
        return;
    }

    selectedPP.value--;

    updateColors();
}

// Reset PP
function reset_pp() {
    move1pp_current.value = form.value.move1pp;
    move2pp_current.value = form.value.move2pp;
    move3pp_current.value = form.value.move3pp;
    move4pp_current.value = form.value.move4pp;

    updateColors();

    toastr.success('Reset PP!');
}

updateColors();
</script>

<template>
    <v-dialog v-model="window_open">
        <v-card>
            <v-toolbar color="error" class="pa-4">
                <v-col class="d-flex">
                    {{ form.name }}
                </v-col>
            </v-toolbar>

            <v-card-text>
                <!-- Move 1 -->
                <v-btn
                    variant="flat"
                    size="x-large"
                    width="100%"
                    :color="move1_col"
                    :disabled="move1pp_current <= 0"
                    @click="use_move(1)"
                >
                    {{ form.move1 }}<br />
                    {{ move1pp_current }} / {{ form.move1pp }}
                </v-btn>

                <!-- Move 2 -->
                <v-btn
                    v-if="move2_valid"
                    variant="flat"
                    size="x-large"
                    width="100%"
                    :color="move2_col"
                    :disabled="move2pp_current <= 0"
                    @click="use_move(2)"
                >
                    {{ form.move2 }}<br />
                    {{ move2pp_current }} / {{ form.move2pp }}
                </v-btn>

                <!-- Move 3 -->
                <v-btn
                    v-if="move3_valid"
                    variant="flat"
                    size="x-large"
                    width="100%"
                    :color="move3_col"
                    :disabled="move3pp_current <= 0"
                    @click="use_move(3)"
                >
                    {{ form.move3 }}<br />
                    {{ move3pp_current }} / {{ form.move3pp }}
                </v-btn>

                <!-- Move 4 -->
                <v-btn
                    v-if="move4_valid"
                    variant="flat"
                    size="x-large"
                    width="100%"
                    :color="move4_col"
                    :disabled="move4pp_current <= 0"
                    @click="use_move(4)"
                >
                    {{ form.move4 }}<br />
                    {{ move4pp_current }} / {{ form.move4pp }}
                </v-btn>
            </v-card-text>

            <v-card-actions class="justify-end">
                <!-- Reset -->
                <v-btn
                    type="button"
                    variant="flat"
                    color="error"
                    @click="reset_pp"
                >
                    <svg-icon type="mdi" :path="mdiRestart" />
                    Reset
                </v-btn>

                <!-- Close -->
                <v-btn
                    type="button"
                    variant="flat"
                    color="grey"
                    @click="exit_hunt_window"
                >
                    <svg-icon type="mdi" :path="mdiCancel" />
                    Close
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<style scoped>
@import 'https://cdnjs.cloudflare.com/ajax/libs/MaterialDesign-Webfont/7.4.47/css/materialdesignicons.min.css';
</style>
